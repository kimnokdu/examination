import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2, minus } from '../common/geom';
import { loopAxisField } from '../math/em';
import type { VisualBaseProps } from '../types';
import { TiltedLoop } from './TiltedLoop';

type Props = VisualBaseProps & { a?: number; N?: number; I?: number };

const [CX, CY] = [193, 92];
const PX_PER_M = 490; // 위 그림과 그래프의 가로 축척이 같다
const num = (v: number) => minus(Number(v.toFixed(1)));

export default function CurrentLoop({ a: aProp = 0.1, N = 10, I = 2, focus }: Props) {
  const [a, setA] = useSyncedState(aProp);
  const H0 = loopAxisField(N, I, a);
  const ry = a * PX_PER_M;
  const yMax = loopAxisField(N, I, 0.05);
  const s = makeScale({ x0: 46, x1: 340, y0: 190, y1: 248 }, [-0.3, 0.3], [0, yMax]);
  const coil = emph(focus, 'coil', 'var(--pw)', 2.4);
  const radius = emph(focus, 'a', 'currentColor', 1.4);
  const field = emph(focus, 'field', 'var(--pw)', 2.4);
  return (
    <Figure
      viewBox="0 0 360 290"
      title="원형 코일 축 위의 자계"
      caption={`중심 자계 H = NI/(2a) = ${N} × ${I} / (2 × ${f2(a)}) = ${num(H0)} AT/m · 직선 도선은 I/(2πr)`}
      controls={<Slider label="반지름 a" min={0.05} max={0.15} step={0.01} value={a} onChange={setA} format={(v) => `${f2(v)} m`} />}
    >
      <line x1={20} y1={CY} x2={340} y2={CY} stroke="var(--muted)" strokeWidth={1} strokeDasharray="6 4" />
      <TiltedLoop cx={CX} cy={CY} rx={ry * 0.38} ry={ry} color={coil.color} width={coil.width} />
      <line x1={CX} y1={CY} x2={CX} y2={CY - ry} stroke={radius.color} strokeWidth={radius.width} />
      <circle cx={CX} cy={CY} r={2.5} fill="currentColor" stroke="none" />
      <text x={CX} y={CY - ry - 5} fontSize="13" textAnchor="middle" fill={radius.color}>a</text>
      <Arrow x1={CX} y1={CY} x2={CX + 82} y2={CY} color={field.color} width={field.width + 0.6} head={12} />
      <text x={CX + 88} y={CY - 6} fontSize="14" fill={field.color}>H</text>
      <text x={8} y={160} fontSize="12">{`N = ${N}회, I = ${I} A`}</text>

      <Axes s={s} xTicks={[-0.3, -0.15, 0, 0.15, 0.3]} yTicks={[0, yMax / 2, yMax]} xLabel="축 위 거리 x (m)" yLabel="H (AT/m)" fmtY={num} />
      <path d={s.path((x) => loopAxisField(N, I, a, x))} fill="none" stroke={field.color} strokeWidth={field.width} />
      <circle cx={s.x(0)} cy={s.y(H0)} r={field.width + 1.5} fill={field.color} stroke="none" />
      <text x={s.x(0) + 9} y={s.y(H0) - 4} fontSize="12" fill={field.color}>{`${num(H0)} AT/m`}</text>
    </Figure>
  );
}
