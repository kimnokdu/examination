import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2 } from './common/geom';
import { inductionTorque, maxTorque, maxTorqueSlip } from './math/machine';
import type { VisualBaseProps } from './types';

type Props = VisualBaseProps & { r2?: number; slip?: number };

const VIEW = '0 0 360 240';
const [PX0, PX1, PY0, PY1] = [40, 340, 190, 20];
const REF_R2 = 0.2;
const xOf = (s: number) => PX0 + (1 - s) * (PX1 - PX0); // 슬립 1(기동) = 왼쪽, 0(동기) = 오른쪽
const yOf = (t: number) => PY0 - (t / maxTorque() / 1.15) * (PY0 - PY1); // 최대토크 기준 정규화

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
  const tOp = inductionTorque(slip, r2);
  const tmax = emph(focus, 'tmax', 'var(--bad)', 1.4);
  const st = emph(focus, 'start', 'var(--warn)', 1.4);
  const op = emph(focus, 'operating', 'var(--ok)', 1.4);
  const sh = emph(focus, 'shift', 'var(--pw)', 2.4);
  const shifted = Math.abs(xOf(sm) - xOf(REF_R2)) > 4;
  return (
    <Figure
      viewBox={VIEW}
      title="토크-슬립 곡선"
      caption={`최대토크 슬립 sₘ = ${f2(sm)} · 최대토크 불변 · 기동토크 ${f1(ratio)}배(r₂ = ${REF_R2} 대비) · 운전점 s = ${f2(slip)}`}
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
      {shifted && <Arrow x1={xOf(REF_R2)} y1={yOf(maxTorque()) - 8} x2={xOf(sm)} y2={yOf(maxTorque()) - 8} color={sh.color} width={sh.width} head={8} />}
      <line x1={xOf(sm)} y1={yOf(maxTorque())} x2={xOf(sm)} y2={PY0} stroke={tmax.color} strokeWidth={tmax.width} strokeDasharray="4 3" />
      <circle cx={xOf(sm)} cy={yOf(maxTorque())} r={5} fill={tmax.color} stroke="none" />
      <text x={xOf(sm)} y={PY0 + 28} fontSize="11" textAnchor="middle" fill={tmax.color}>sₘ = r₂/x = {f2(sm)}</text>
      <text x={xOf(sm) + 8} y={yOf(maxTorque()) + 14} fontSize="11" fill={tmax.color} stroke="var(--bg)" strokeWidth={3} paintOrder="stroke">Tmax</text>
      <circle cx={xOf(1)} cy={yOf(t1)} r={5} fill={st.color} stroke="none" />
      <text x={xOf(1) + 8} y={yOf(t1) + 16} fontSize="11" fill={st.color} stroke="var(--bg)" strokeWidth={3} paintOrder="stroke">기동토크</text>
      <line x1={xOf(slip)} y1={yOf(tOp)} x2={xOf(slip)} y2={PY0} stroke={op.color} strokeWidth={op.width} strokeDasharray="3 3" />
      <circle cx={xOf(slip)} cy={yOf(tOp)} r={5} fill={op.color} stroke="none" />
      <text x={xOf(slip)} y={yOf(tOp) + 18} fontSize="11" textAnchor={slip < 0.15 ? 'end' : 'middle'} fill={op.color} stroke="var(--bg)" strokeWidth={3} paintOrder="stroke">운전점</text>
    </Figure>
  );
}
