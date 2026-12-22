import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { nextStandardSize, peMinSize } from '../math/kec';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { s?: number };

const SIZES = [6, 10, 16, 25, 35, 50, 70, 95, 120];
const sc = makeScale({ x0: 48, x1: 336, y0: 30, y1: 196 }, [0, 125], [0, 70]);
const nearest = (v: number) => SIZES.reduce((best, w, i) => (Math.abs(w - v) < Math.abs(SIZES[best] - v) ? i : best), 0);

export default function PeSize({ s: sProp = 50, focus }: Props) {
  const [index, setIndex] = useSyncedState(nearest(sProp));
  const S = SIZES[index];
  const pe = peMinSize(S);
  const std = nextStandardSize(pe);
  const caption = S <= 16 ? `S = ${S} ≤ 16 → 같은 굵기 ${S} mm² 이상`
    : S <= 35 ? `16 < ${S} ≤ 35 → 16 mm² 이상`
    : std === pe ? `S = ${S} > 35 → S/2 = ${pe} mm² 이상 (선도체와 같은 재질)`
    : `S = ${S} > 35 → S/2 = ${pe} → 규격으로 ${std} mm²`;
  const parts = [
    { key: 'low', d: `M${sc.x(0)} ${sc.y(0)} L${sc.x(16)} ${sc.y(16)}`, name: 'S', nx: sc.x(13), ny: sc.y(16) - 8, anchor: 'end' as const },
    { key: 'mid', d: `M${sc.x(16)} ${sc.y(16)} L${sc.x(35)} ${sc.y(16)}`, name: '16', nx: sc.x(30), ny: sc.y(16) + 19, anchor: 'middle' as const },
    { key: 'high', d: `M${sc.x(35)} ${sc.y(17.5)} L${sc.x(125)} ${sc.y(62.5)}`, name: 'S/2', nx: sc.x(73), ny: sc.y(42), anchor: 'end' as const },
  ];
  const onPoint = isFocus(focus, 'point');
  const [px, py] = [sc.x(S), sc.y(pe)];
  return (
    <Figure
      viewBox="0 0 360 236"
      title="선도체 단면적에 따른 보호도체 최소 단면적"
      caption={caption}
      controls={<Slider label="선도체 S" min={0} max={SIZES.length - 1} step={1} value={index} onChange={setIndex} format={(i) => `${SIZES[i]} mm²`} />}
    >
      <Axes s={sc} xTicks={[0, 16, 35, 50, 70, 95, 120]} yTicks={[0, 16, 35, 70]} xLabel="선도체 S [mm²]" yLabel="보호도체 최소 [mm²]" />
      <path d={`M${sc.x(0)} ${py} H${px} V${sc.y(0)}`} fill="none" stroke="var(--warn)" strokeWidth={onPoint ? 2.4 : 1.4} strokeDasharray="4 3" />
      {parts.map((p) => {
        const e = emph(focus, p.key, 'var(--cc)', 2.4);
        const on = isFocus(focus, p.key);
        return (
          <g key={p.key}>
            <path d={p.d} fill="none" stroke={e.color} strokeWidth={e.width} />
            <text x={p.nx} y={p.ny} fontSize={on ? 15 : 13} fontWeight={on ? 700 : 400} textAnchor={p.anchor} fill={e.color}>{p.name}</text>
          </g>
        );
      })}
      <circle cx={px} cy={py} r={onPoint ? 7 : 4.5} fill="var(--warn)" stroke="none" />
      <text x={sc.box.x0 + 10} y={sc.box.y0 + 16} fontSize={onPoint ? 17 : 14} fontWeight={700} fill="var(--warn)">{std === pe ? `${pe} mm²` : `${pe} → ${std} mm²`}</text>
    </Figure>
  );
}
