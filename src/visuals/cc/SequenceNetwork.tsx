import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { svgSub } from '../common/sub';
import { useSyncedState } from '../common/useSyncedState';
import { emph, emphKeep, f2 } from '../common/geom';
import { lineGroundFault } from '../math/ac';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { z0?: number; z1?: number; z2?: number };

const [LX, CX] = [52, 160]; // 왼쪽 귀선, 소자가 놓인 세로선
const TOP = 30;

export default function SequenceNetwork({ z0: z0Prop = 0.1, z1 = 0.2, z2 = 0.2, focus }: Props) {
  const [z0, setZ0] = useSyncedState(z0Prop);
  const { i0, ig } = lineGroundFault(z0, z1, z2);
  // 강조색은 전류의 색과 거의 같다. 고리는 굵기로만 강조해야 그 위의 전류 화살표가 보인다
  const loop = emphKeep(focus, 'series', 'var(--text)', 1.6);
  const zero = emph(focus, 'Z0', loop.color, loop.width);
  const cur = { color: 'var(--flow)', width: 2.4 };
  const ringWidth = Math.max(cur.width, loop.width + 0.8); // 고리가 굵어지면 그 위의 화살표도 굵어져 묻히지 않는다
  const zeroCur = emph(focus, 'I0', cur.color, cur.width); // 오른쪽 세 화살표 중 I₀ 만 강조한다
  const total = emph(focus, 'Ig', 'var(--flow)', 5);
  const px = Math.min(26, 210 / Math.max(ig, 1e-9)); // I₀ 1 단위의 화살표 길이
  const len = i0 * px;
  const boxes = [
    { name: 'Z₁', phase: '정상분', y: 90, st: loop },
    { name: 'Z₂', phase: '역상분', y: 154, st: loop },
    { name: 'Z₀', phase: '영상분', y: 218, st: zero },
  ];
  return (
    <Figure
      viewBox="0 0 360 280"
      title="1선 지락의 대칭분 직렬 회로"
      caption={`I₀ = E/(Z₀+Z₁+Z₂) = 1/${f2(z0 + z1 + z2)} = ${f2(i0)} → I_g = 3I₀ = ${f2(ig)} (E = 1 기준)`}
      controls={<Slider label="영상 Z₀" min={0.05} max={0.5} step={0.05} value={z0} onChange={setZ0} format={f2} />}
    >
      <path d={`M${CX} 34 V18 H${LX} V262 H${CX} V246 M${CX} 66 V90 M${CX} 118 V154 M${CX} 182 V218`} fill="none" stroke={loop.color} strokeWidth={loop.width} />
      <circle cx={CX} cy={50} r={16} fill="none" stroke={loop.color} strokeWidth={loop.width} />
      <text x={CX} y={55} fontSize="14" textAnchor="middle">E</text>
      {boxes.map((b) => (
        <g key={b.name}>
          <rect x={CX - 24} y={b.y} width={48} height={28} rx={3} fill="none" stroke={b.st.color} strokeWidth={b.st.width} />
          <text x={CX} y={b.y + 19} fontSize="14" textAnchor="middle">{b.name}</text>
          <text x={CX + 31} y={b.y + 18} fontSize="12" fill="var(--muted)">{b.phase}</text>
        </g>
      ))}
      {/* 고리를 한 방향으로 도는 같은 전류 */}
      <g>
        <Arrow x1={LX} y1={166} x2={LX} y2={118} color={cur.color} width={ringWidth} head={11} />
        <Arrow x1={LX + 26} y1={18} x2={LX + 70} y2={18} color={cur.color} width={ringWidth} />
        <Arrow x1={LX + 70} y1={262} x2={LX + 26} y2={262} color={cur.color} width={ringWidth} />
      </g>
      <text x={LX + 7} y={145} fontSize="12" fill={cur.color}>I₁ = I₂ = I₀</text>

      {['I₁', 'I₂', 'I₀'].map((name, i) => {
        const st = name === 'I₀' ? zeroCur : cur;
        return (
          <g key={name}>
            <Arrow x1={270} y1={TOP + i * len} x2={270} y2={TOP + (i + 1) * len} color={st.color} width={st.width} head={10} />
            <text x={258} y={TOP + (i + 0.5) * len + 4} fontSize={st === zeroCur && isFocus(focus, 'I0') ? 16 : 13} textAnchor="end" fill={st.color}>{name}</text>
          </g>
        );
      })}
      <Arrow x1={306} y1={TOP} x2={306} y2={TOP + 3 * len} color={total.color} width={isFocus(focus, 'Ig') ? 9 : total.width} head={16} />
      <text x={306} y={TOP + 3 * len + 18} fontSize="13" textAnchor="middle" fill={total.color}>{svgSub('I_g = 3I₀')}</text>
    </Figure>
  );
}
