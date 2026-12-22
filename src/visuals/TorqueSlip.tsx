import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2 } from './common/geom';
import { svgSub } from './common/sub';
import { inductionTorque, maxTorque, maxTorqueSlip } from './math/machine';
import type { VisualBaseProps } from './types';

type Props = VisualBaseProps & { r2?: number; slip?: number };

const VIEW = '0 0 360 240';
const [PX0, PX1, PY0, PY1] = [54, 340, 190, 20];
const REF_R2 = 0.2;
const xOf = (s: number) => PX0 + (1 - s) * (PX1 - PX0); // 슬립 1(기동) = 왼쪽, 0(동기) = 오른쪽
const yOf = (t: number) => PY0 - (t / maxTorque() / 1.15) * (PY0 - PY1); // 최대토크 기준 정규화
const PEAK = yOf(maxTorque()); // r₂ 와 관계없이 같은 높이

function curve(r2: number) {
  let d = '';
  for (let i = 0; i <= 120; i++) {
    const s = 1 - i / 120;
    d += `${i === 0 ? 'M' : 'L'}${xOf(s).toFixed(1)} ${yOf(inductionTorque(s, r2)).toFixed(1)} `;
  }
  return d;
}

export default function TorqueSlip({ r2: r2Prop = 0.2, slip: slipProp = 0.05, focus }: Props) {
  const [r2, setR2] = useSyncedState(r2Prop);
  const [slip, setSlip] = useSyncedState(slipProp);
  const sm = maxTorqueSlip(r2);
  const t1 = inductionTorque(1, r2);
  const ratio = t1 / inductionTorque(1, REF_R2);
  const [xm, x1, xs] = [xOf(sm), xOf(1), xOf(slip)];
  const [y1, ys] = [yOf(t1), yOf(inductionTorque(slip, r2))];
  const tmax = emph(focus, 'tmax', 'var(--bad)', 1.4);
  const st = emph(focus, 'start', 'var(--warn)', 1.4);
  const op = emph(focus, 'operating', 'var(--ok)', 1.4);
  const sh = emph(focus, 'shift', 'var(--pw)', 2.4);
  // 점 셋이 한곳에 몰릴 수 있어 이름은 점 옆이 아니라 축의 값으로 쓴다. 토크는 세로축 왼쪽, 슬립은 가로축 아래
  const startY = Math.max(y1 + 4, PEAK + 17); // 기동토크가 최대토크에 가까우면 T_max 바로 아래
  const under = (x: number) => Math.min(316, Math.max(PX0 - 10, x));
  return (
    <Figure
      viewBox={VIEW}
      title="토크-슬립 곡선"
      caption={`최대토크 슬립 s_m = ${f2(sm)} · 최대토크 불변 · 기동토크 ${f1(ratio)}배(r₂ = ${REF_R2} 대비) · 운전점 s = ${f2(slip)}`}
      controls={
        <>
          <Slider label="2차저항 r₂" min={0.05} max={1} step={0.05} value={r2} onChange={setR2} format={f2} />
          <Slider label="운전 슬립 s" min={0} max={1} step={0.01} value={slip} onChange={setSlip} format={f2} />
        </>
      }
    >
      <line x1={PX0} y1={PY0} x2={PX1} y2={PY0} stroke="var(--line)" strokeWidth={1.2} />
      <line x1={PX0} y1={PY0} x2={PX0} y2={PY1} stroke="var(--line)" strokeWidth={1.2} />
      <text x={PX0 + 4} y={PY1 + 4} fontSize="11" fill="var(--muted)">토크 T</text>
      <text x={PX0} y={PY0 + 14} fontSize="11" fill="var(--muted)">s = 1 (기동)</text>
      <text x={(PX0 + PX1) / 2} y={PY0 + 14} fontSize="11" textAnchor="middle" fill="var(--muted)">속도 →</text>
      <text x={PX1} y={PY0 + 14} fontSize="11" textAnchor="end" fill="var(--muted)">s = 0 (동기)</text>
      <path d={curve(REF_R2)} fill="none" stroke="var(--muted)" strokeWidth={1.4} opacity={0.7} />
      <path d={curve(r2)} fill="none" stroke="var(--cc)" strokeWidth={2.6} />
      {Math.abs(xm - xOf(REF_R2)) > 4 && <Arrow x1={xOf(REF_R2)} y1={PEAK - 8} x2={xm} y2={PEAK - 8} color={sh.color} width={sh.width} head={8} />}
      {/* 비례추이: 꼭대기는 이 가로선을 따라 움직인다 */}
      <path d={`M${PX0} ${PEAK} H${xm} V${PY0}`} fill="none" stroke={tmax.color} strokeWidth={tmax.width} strokeDasharray="4 3" />
      <circle cx={xm} cy={PEAK} r={5} fill={tmax.color} stroke="none" />
      <text x={PX0 - 8} y={PEAK + 4} fontSize="11" textAnchor="end" fill={tmax.color}>{svgSub('T_{max}')}</text>
      <text x={under(xm)} y={PY0 + 28} fontSize="11" textAnchor="middle" fill={tmax.color}>{svgSub(`s_m = r₂/x = ${f2(sm)}`)}</text>
      <circle cx={x1} cy={y1} r={5} fill={st.color} stroke="none" />
      <text x={PX0 - 8} y={startY} fontSize="11" textAnchor="end" fill={st.color}>기동토크</text>
      <line x1={xs} y1={ys} x2={xs} y2={PY0} stroke={op.color} strokeWidth={op.width} strokeDasharray="3 3" />
      <circle cx={xs} cy={ys} r={5} fill={op.color} stroke="none" />
      <text x={under(xs)} y={PY0 + 43} fontSize="11" textAnchor="middle" fill={op.color}>{`운전점 s = ${f2(slip)}`}</text>
    </Figure>
  );
}
