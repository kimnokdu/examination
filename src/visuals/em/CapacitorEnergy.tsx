import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emphKeep } from '../common/geom';
import { capacitorCharge, capacitorEnergy } from '../math/em';
import { isFocus, type VisualBaseProps } from '../types';

/** C: 정전용량 [μF], V: 충전전압 [V] */
type Props = VisualBaseProps & { C?: number; V?: number };

const s = makeScale({ x0: 44, x1: 340, y0: 72, y1: 232 }, [0, 360], [0, 120]);
const joule = (v: number) => `${Number(v.toFixed(6))} J`;

export default function CapacitorEnergy({ C: cProp = 2, V: vProp = 100, focus }: Props) {
  const [C, setC] = useSyncedState(cProp);
  const [V, setV] = useSyncedState(vProp);
  const [Q, W] = [capacitorCharge(C, V), capacitorEnergy(C, V)];
  const area = emphKeep(focus, 'area', 'var(--ok)', 1.6);
  const rect = emphKeep(focus, 'rect', 'var(--bad)', 1.4);
  const [areaOn, rectOn, pointOn] = ['area', 'rect', 'point'].map((k) => isFocus(focus, k));
  const [x, y] = [s.x(Q), s.y(V)];
  return (
    <Figure
      viewBox="0 0 360 270"
      title="콘덴서를 충전할 때의 전하와 전압, 정전에너지"
      caption={`Q = CV = ${C} × ${V} = ${Q} μC · W = ½CV² = ½ × ${C}×10⁻⁶ × ${V}² = ${joule(W)}`}
      controls={
        <>
          <Slider label="정전용량 C" min={1} max={3} step={0.5} value={C} onChange={setC} format={(v) => `${v} μF`} />
          <Slider label="전압 V" min={40} max={120} step={10} value={V} onChange={setV} format={(v) => `${v} V`} />
        </>
      }
    >
      <rect x={14} y={11} width={12} height={12} fill={area.color} opacity={0.45} stroke="none" />
      <text x={32} y={21} fontSize={areaOn ? 15 : 13} fill={area.color}>{`색칠한 넓이 = ½QV = ${joule(W)}`}</text>
      <rect x={14} y={31} width={12} height={12} fill="none" stroke={rect.color} strokeWidth={rect.width} strokeDasharray="4 3" />
      <text x={32} y={41} fontSize={rectOn ? 15 : 13} fill={rect.color}>{`점선 사각형 = QV = ${joule(2 * W)} (½ 을 빠뜨린 값)`}</text>

      <Axes s={s} xTicks={[0, 100, 200, 300]} yTicks={[0, 50, 100]} xLabel="쌓인 전하 Q [μC]" yLabel="전압 V [V]" />
      <path d={`M${s.x(0)} ${s.y(0)} L${x} ${y} V${s.y(0)} Z`} fill={area.color} opacity={areaOn ? 0.6 : 0.35} stroke="none" />
      <path d={s.path((q) => q / C)} fill="none" stroke="var(--cc)" strokeWidth={2} />
      <path d={`M${s.x(0)} ${y} H${x} V${s.y(0)}`} fill="none" stroke={rect.color} strokeWidth={rect.width} strokeDasharray="5 4" />
      {/* 식에 넣는 두 값: 전압 축의 V, 전하 축의 Q */}
      {pointOn && [[s.x(0), y], [x, s.y(0)]].map(([cx, cy]) => <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={3.5} fill="var(--accent)" stroke="none" />)}
      <circle cx={x} cy={y} r={pointOn ? 7 : 4.5} fill={pointOn ? 'var(--accent)' : 'currentColor'} stroke="none" />
    </Figure>
  );
}
