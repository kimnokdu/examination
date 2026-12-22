import { useMemo } from 'react';
import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f1, f2 } from '../common/geom';
import { bellLoad, spreadForTotal, spreadLoads, totalPeak } from '../math/pw';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { peaks?: number[]; total?: number };

const PEAKS = [50, 30, 20];
const COLORS = ['var(--cc)', 'var(--warn)', 'var(--pw)'];
const BOX = { x0: 40, x1: 340, y0: 30, y1: 200 };
const num = (v: number) => String(Math.round(v * 10) / 10);

type Anchor = 'start' | 'middle' | 'end';
interface Spot { x: number; y: number; anchor: Anchor }
interface Area { x0: number; x1: number; y0: number; y1: number }

const area = ({ x, y, anchor }: Spot, text: string, f: number): Area => {
  const w = [...text].reduce((a, c) => a + (/[가-힣]/.test(c) ? 0.92 : c === ' ' || c === '.' ? 0.3 : 0.6), 0) * f;
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return { x0: x0 - 1, x1: x0 + w + 1, y0: y - 0.8 * f, y1: y + 0.2 * f };
};
const meets = (a: Area, b: Area) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/** 부하 값 글자의 후보 자리: 꼭짓점 바로 위에서 가까운 순서 */
const NEAR = Array.from({ length: 17 }, (_, i) => (i - 8) * 4)
  .flatMap((dx) => Array.from({ length: 29 }, (_, j) => ({ dx, dy: (j - 12) * 2 })))
  .sort((a, b) => Math.hypot(a.dx, a.dy + 5) - Math.hypot(b.dx, b.dy + 5));

/** 후보 가운데 곡선과 다른 글자에 걸리지 않는 첫 자리. 모두 걸리면 첫 후보 */
function freeSpot(spots: Spot[], text: string, f: number, curves: { y: (px: number) => number; half: number }[], taken: Area[]): Spot {
  const found = spots.find((spot) => {
    const a = area(spot, text, f);
    if (a.y1 > BOX.y1 || taken.some((t) => meets(a, t))) return false;
    return curves.every(({ y, half }) => {
      for (let px = a.x0; px <= a.x1; px += 0.5) {
        const py = y(px);
        if (py + half > a.y0 && py - half < a.y1) return false;
      }
      return true;
    });
  });
  return found ?? spots[0];
}

export default function DemandCurve({ peaks = PEAKS, total = 80, focus }: Props) {
  const key = peaks.join(',');
  const d0 = useMemo(() => spreadForTotal(peaks, total), [key, total]);
  const [d, setD] = useSyncedState(d0);
  const loads = spreadLoads(peaks, d);
  const top = totalPeak(loads);
  const sum = peaks.reduce((a, b) => a + b, 0);
  const s = makeScale(BOX, [0, 24], [0, Math.max(110, sum * 1.1)]);
  const each = isFocus(focus, 'each');
  const sumLine = emph(focus, 'sum', 'var(--ok)', 3);
  const peakOn = isFocus(focus, 'peak');
  const [px, py] = [s.x(top.at), s.y(top.value)];

  const hourAt = (x: number) => ((x - BOX.x0) / (BOX.x1 - BOX.x0)) * 24;
  const curves = [
    ...loads.map((l) => ({ y: (x: number) => s.y(bellLoad(hourAt(x), l)), half: each ? 1.6 : 0.7 })),
    { y: (x: number) => s.y(loads.reduce((a, l) => a + bellLoad(hourAt(x), l), 0)), half: sumLine.width / 2 },
    { y: () => s.y(sum), half: 0.6 }, // 개별 최대의 합 점선
  ];
  const taken: Area[] = [{ x0: px - 8, x1: px + 8, y0: py - 8, y1: py + 8 }];
  const topText = `합성 최대 ${num(top.value)} kW`;
  const topSize = peakOn ? 14 : 12;
  const topSpot = freeSpot(
    ([[10, -6, 'start'], [-10, -6, 'end'], [10, -18, 'start'], [-10, -18, 'end'], [0, -18, 'middle'], [14, 4, 'start'], [22, 8, 'start']] as const)
      .map(([dx, dy, anchor]) => ({ x: px + dx, y: py + dy, anchor })),
    topText, topSize, curves, taken,
  );
  taken.push(area(topSpot, topText, topSize));
  const peakSize = each ? 15 : 12;
  // 같은 값이 가까이 겹치면 한 번만 쓴다. 어느 곡선에도 걸리지 않는 가장 가까운 자리에 둔다
  const values = loads.flatMap((l, i) => {
    if (loads.slice(0, i).some((o) => o.peak === l.peak && Math.abs(s.x(o.at) - s.x(l.at)) < 18)) return [];
    const [ax, ay] = [s.x(l.at), s.y(l.peak)];
    const spots = NEAR.map(({ dx, dy }) => ({ x: ax + dx, y: ay + dy, anchor: 'middle' as const }));
    const spot = freeSpot(spots, String(l.peak), peakSize, curves, taken);
    taken.push(area(spot, String(l.peak), peakSize));
    return [{ ...spot, text: l.peak, color: COLORS[i % 3], key: i }];
  });
  return (
    <Figure
      viewBox="0 0 360 250"
      title="하루 부하 곡선과 합성 최대전력"
      caption={`부등률 = (${peaks.join(' + ')})/${num(top.value)} = ${f2(sum / top.value)} · 최대가 되는 시각이 어긋날수록 커진다`}
      controls={<Slider label="시각 차" min={0} max={6} step={0.1} value={d} onChange={setD} format={(v) => `${f1(v)}시간`} />}
    >
      <Axes s={s} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 50, 100]} xLabel="시각 [h]" yLabel="P [kW]" />
      <line x1={BOX.x0} y1={s.y(sum)} x2={BOX.x1} y2={s.y(sum)} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="5 4" />
      {loads.map((l, i) => (
        <path key={i} d={s.path((t) => bellLoad(t, l))} fill="none" stroke={COLORS[i % 3]} strokeWidth={each ? 3.2 : 1.4} />
      ))}
      <path d={s.path((t) => loads.reduce((a, l) => a + bellLoad(t, l), 0))} fill="none" stroke={sumLine.color} strokeWidth={sumLine.width} />
      {values.map((v) => <text key={v.key} x={v.x} y={v.y} fontSize={peakSize} textAnchor="middle" fill={v.color}>{v.text}</text>)}
      <text x={BOX.x0 + 4} y={s.y(sum) - 5} fontSize="11" fill="var(--muted)">{`개별 최대의 합 ${sum} kW`}</text>
      <circle cx={px} cy={py} r={peakOn ? 7 : 4} fill="var(--ok)" stroke={peakOn ? 'var(--accent)' : 'none'} strokeWidth={3} />
      <text x={topSpot.x} y={topSpot.y} fontSize={topSize} textAnchor={topSpot.anchor} fill="var(--ok)">{topText}</text>
    </Figure>
  );
}
