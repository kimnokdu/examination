import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emphKeep, f1, polar } from '../common/geom';
import { lineChargeField } from '../math/em';
import { isFocus, type VisualBaseProps } from '../types';

/** lambda: 선전하밀도 [10⁻⁸ C/m], r: 거리 [m] */
type Props = VisualBaseProps & { lambda?: number; r?: number };

const [CX, CY, K] = [88, 112, 18]; // 전선의 단면, 1 m = 18px
const num = (v: number) => String(Math.round(v));

export default function LineCharge({ lambda = 2, r: rProp = 1, focus }: Props) {
  const [r, setR] = useSyncedState(rProp);
  const at = (x: number) => lineChargeField(lambda, x);
  const E = at(r);
  const s = makeScale({ x0: 212, x1: 346, y0: 40, y1: 180 }, [0, 4], [0, at(0.5) * 1.1]);
  const lines = emphKeep(focus, 'lines', 'var(--cc)', 1.6);
  const point = emphKeep(focus, 'point', 'var(--ok)', 1.2);
  const [coefOn, pointOn] = [isFocus(focus, 'coef'), isFocus(focus, 'point')];
  return (
    <Figure
      viewBox="0 0 360 246"
      title="무한 직선 전하 둘레의 전계"
      caption={`E = 2 × 9×10⁹ × ${lambda}×10⁻⁸ ÷ ${r} = ${num(E)} V/m`}
      controls={<Slider label="거리 r" min={0.5} max={4} step={0.1} value={r} onChange={setR} format={(v) => `${f1(v)} m`} />}
    >
      {/* 전선을 끝에서 본 모습 */}
      {Array.from({ length: 12 }, (_, i) => {
        const [ax, ay] = polar(CX, CY, 12, 15 + 30 * i);
        const [bx, by] = polar(CX, CY, 80, 15 + 30 * i);
        return <Arrow key={i} x1={ax} y1={ay} x2={bx} y2={by} color={lines.color} width={lines.width} head={8} />;
      })}
      <circle cx={CX} cy={CY} r={K * r} fill="none" stroke={point.color} strokeWidth={point.width + 0.4} strokeDasharray="4 3" />
      <circle cx={CX} cy={CY} r={7} fill="var(--bad)" stroke="none" />
      <path d={`M${CX - 4} ${CY} H${CX + 4} M${CX} ${CY - 4} V${CY + 4}`} stroke="var(--bg)" strokeWidth={1.8} />
      <circle cx={CX + K * r} cy={CY} r={pointOn ? 5.5 : 4} fill={point.color} stroke="none" />
      <text x={CX} y={211} fontSize="12" textAnchor="middle" fill={point.color}>{`점선: r = ${f1(r)} m`}</text>

      <Axes s={s} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, at(2), at(1), at(0.5)]} xLabel="거리 r [m]" yLabel="전계 E [V/m]" fmtY={num} />
      <path d={`M${s.box.x0} ${s.y(E)} H${s.x(r)} V${s.box.y1}`} fill="none" stroke={point.color} strokeWidth={point.width} strokeDasharray="3 3" />
      {coefOn && <path d={s.path((x) => at(x) / 2, 0.25)} fill="none" stroke="var(--bad)" strokeWidth={2} strokeDasharray="6 4" />}
      <path d={s.path(at, 0.46)} fill="none" stroke={lines.color} strokeWidth={lines.width + 0.8} />
      <circle cx={s.x(r)} cy={s.y(E)} r={pointOn ? 5.5 : 4} fill={point.color} stroke="none" />
      <text x={346} y={54} fontSize={pointOn ? 16 : 13} textAnchor="end" fill={point.color}>{`${num(E)} V/m`}</text>
      {coefOn && <text x={346} y={73} fontSize="12" textAnchor="end" fill="var(--bad)">{`2를 빠뜨리면 ${num(E / 2)}`}</text>}
      <text x={180} y={238} fontSize="11" textAnchor="middle" fill="var(--muted)">전속이 둘레 2πr 에 퍼지므로 E 는 1/r 로 줄어든다</text>
    </Figure>
  );
}
