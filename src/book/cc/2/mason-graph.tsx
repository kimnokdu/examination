import { useRef } from 'react';
import { useClock, useTime } from '../../../motion/useClock';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { htmlSub } from '../../../visuals/common/sub';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';

type Net = 'A' | 'B';
interface Branch { id: string; d: string; head: [number, number, number]; name: string; at: [number, number] }

const Y = 92;
/** 곧은 가지와 휜 가지. head 는 가지 한가운데의 화살촉 [x, y, 각도] */
const line = (id: string, x1: number, x2: number, name: string): Branch => ({ id, d: `M${x1} ${Y}L${x2} ${Y}`, head: [(x1 + x2) / 2 + 4, Y, 0], name, at: [(x1 + x2) / 2, Y - 8] });
const arc = (id: string, x1: number, x2: number, h: number, name: string): Branch => {
  const mid = (x1 + x2) / 2;
  return { id, d: `M${x1} ${Y}Q${mid} ${Y + 2 * h} ${x2} ${Y}`, head: [mid + (x2 > x1 ? 4 : -4), Y + h, x2 > x1 ? 0 : 180], name, at: [mid, Y + h + (h > 0 ? 16 : -8)] };
};

const NETS: Record<Net, { nodes: [number, string][]; branches: Branch[] }> = {
  A: {
    nodes: [[22, 'R'], [92, ''], [162, ''], [240, ''], [336, 'C']],
    branches: [
      line('r', 22, 92, '1'), line('g1', 92, 162, 'G_1'), line('g2', 162, 240, 'G_2'), line('g3', 240, 336, 'G_3'),
      arc('h1', 240, 92, -42, '−H_1'), arc('h2', 336, 162, 46, '−H_2'),
    ],
  },
  B: {
    nodes: [[18, 'R'], [68, ''], [138, ''], [204, ''], [274, ''], [340, 'C']],
    branches: [
      { ...line('r', 18, 68, '1'), at: [43, Y + 16] }, line('g1', 68, 138, 'G_1'), line('u', 138, 204, '1'), line('g2', 204, 274, 'G_2'), { ...line('o', 274, 340, '1'), at: [316, Y + 16] },
      arc('h1', 138, 68, 36, '−H_1'), arc('h2', 274, 204, 36, '−H_2'), arc('g3', 18, 340, -58, 'G_3'),
    ],
  },
};

/** on 은 짚는 가지들. loop 면 고리, 아니면 길 */
const STEPS = [
  { title: '마디와 가지', text: '점은 신호(마디), 화살표는 곱하는 이득(가지)이다. 마디의 값은 들어오는 가지를 모두 더한 것이다.', p: { net: 'A' as Net, on: ['r', 'g1', 'g2', 'g3', 'h1', 'h2'], sum: '앞의 블록선도와 같은 계' } },
  { title: '전향경로', text: '$R$ 에서 $C$ 까지 화살표를 따라 같은 마디를 두 번 지나지 않고 가는 길이다. 하나뿐이고 $P_1=G_1G_2G_3$ 이다.', p: { net: 'A' as Net, on: ['r', 'g1', 'g2', 'g3'], sum: 'P_1 = G_1G_2G_3' } },
  { title: '첫째 루프', text: '떠난 마디로 되돌아오는 길이 루프다. 이득은 $L_1=-G_1G_2H_1$ 이다.', p: { net: 'A' as Net, on: ['g1', 'g2', 'h1'], sum: 'L_1 = −G_1G_2H_1' } },
  { title: '둘째 루프와 Δ', text: '$L_2=-G_2G_3H_2$ 는 $L_1$ 과 마디를 함께 쓴다. 그래서 곱의 항이 없다. 경로가 두 루프에 다 닿으므로 $\\Delta_1=1$ 이다.', p: { net: 'A' as Net, on: ['g2', 'g3', 'h2'], sum: 'Δ = 1 + G_1G_2H_1 + G_2G_3H_2' } },
  { title: '떨어진 두 루프', text: '다른 계(계 B)다. 두 루프는 마디를 하나도 함께 쓰지 않는다. $\\Delta$ 에 두 이득의 곱 $L_1L_2$ 가 더해진다.', p: { net: 'B' as Net, on: ['g1', 'h1', 'g2', 'h2'], sum: 'Δ = 1 − L_1 − L_2 + L_1L_2' } },
  { title: '위를 지나지 않는 길', text: '$P_1=G_1G_2$ 는 두 루프에 다 닿는다. 루프를 모두 지우고 남는 것이 없어 $\\Delta_1=1$ 이다.', p: { net: 'B' as Net, on: ['r', 'g1', 'u', 'g2', 'o'], sum: 'P_1 = G_1G_2,  Δ_1 = 1' } },
  { title: '루프에 닿지 않는 길', text: '$P_2=G_3$ 는 어느 루프에도 닿지 않는다. 루프가 모두 남으므로 $\\Delta_2=\\Delta$ 다.', p: { net: 'B' as Net, on: ['g3'], sum: 'P_2 = G_3,  Δ_2 = Δ' } },
];

/** 메이슨 공식의 전향경로와 루프가 선도의 어느 가지인지, 서로 떨어졌다는 것이 무엇인지 짚어 보게 된다 */
export default function MasonGraph() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(2, host);
  useTime(clock);
  const { p, guide } = useGuided(STEPS);
  const net = NETS[p.net];
  const at = clock.phase * 45;
  return (
    <FigFrame title="신호흐름선도의 경로와 루프" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 178" role="img" aria-label={`신호흐름선도. ${guide.steps[guide.at].title}`}>
            {net.branches.map((b) => {
              const on = p.on.includes(b.id);
              const color = on ? 'var(--accent)' : 'var(--muted)';
              return (
                <g key={`${p.net}${b.id}`}>
                  <path d={b.d} fill="none" stroke={color} strokeWidth={on ? 2.8 : 1.4} />
                  {on && <Flow d={b.d} at={at} color="var(--accent)" r={3} />}
                  <g transform={`translate(${b.head[0]} ${b.head[1]}) rotate(${b.head[2]})`}><path d="M0 0L-9 -5.5L-9 5.5Z" fill={color} /></g>
                  <Txt x={b.at[0]} y={b.at[1]} color={on ? 'var(--accent)' : 'var(--muted)'}>{b.name}</Txt>
                </g>
              );
            })}
            {net.nodes.map(([x, name]) => (
              <g key={x}>
                <circle cx={x} cy={Y} r={4.5} fill="var(--surface)" stroke="currentColor" strokeWidth={2} />
                {name && <Txt x={x} y={Y + 20} size={13}>{name}</Txt>}
              </g>
            ))}
          </svg>
          <p className="fig-note" style={{ textAlign: 'center' }} aria-live="polite">{htmlSub(p.sum)}</p>
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)} %`} label="신호의 흐름" />
          <Guide {...guide} />
        </div>
      )}
    </FigFrame>
  );
}
