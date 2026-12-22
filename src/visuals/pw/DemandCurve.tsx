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
      {loads.map((l, i) => (loads.slice(0, i).some((o) => o.peak === l.peak && Math.abs(s.x(o.at) - s.x(l.at)) < 18) ? null : (
        <text key={i} x={s.x(l.at)} y={s.y(l.peak) - s.y(top.value) < 22 ? s.y(l.peak) + 15 : s.y(l.peak) - (each ? 7 : 5)} fontSize={each ? 15 : 12} textAnchor="middle" fill={COLORS[i % 3]}>{l.peak}</text>
      )))}
      <text x={BOX.x0 + 4} y={s.y(sum) - 5} fontSize="11" fill="var(--muted)">{`개별 최대의 합 ${sum} kW`}</text>
      <circle cx={px} cy={py} r={peakOn ? 7 : 4} fill="var(--ok)" stroke={peakOn ? 'var(--accent)' : 'none'} strokeWidth={3} />
      <text x={px + 10} y={py - 6} fontSize={peakOn ? 14 : 12} fill="var(--ok)">{`합성 최대 ${num(top.value)} kW`}</text>
    </Figure>
  );
}
