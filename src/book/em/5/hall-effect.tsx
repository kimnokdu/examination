import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { hallPush } from './force.math';

interface HallParams { sign: 1 | -1; steady: boolean }
const STEPS: { title: string; text: string; p: HallParams }[] = [
  { title: '전자가 한쪽으로 밀린다', p: { sign: -1, steady: false }, text: '구리에서는 전자가 전류와 **반대쪽**으로 달린다. 자계가 뒤로 들어가면 전자는 위쪽으로 밀려 위 가장자리에 모인다.' },
  { title: '두 힘이 맞서면 멈춘다', p: { sign: -1, steady: true }, text: '위에 −, 아래에 +가 쌓여 전계가 생긴다. 이 전계가 미는 힘과 자계의 힘이 같아지면 전자는 다시 곧게 간다.' },
  { title: '+전하가 흐르는 반도체라면', p: { sign: 1, steady: true }, text: '전류의 방향이 같으면 +전하도 **똑같이 위로** 밀린다. 이번에는 위가 +다. 전압의 부호로 무엇이 흐르는지 알아낸다.' },
];
const [X0, X1, Y0, Y1] = [56, 304, 52, 140];
const W = X1 - X0;
const MID = (Y0 + Y1) / 2;
/** 처음 높이가 다른 전하들. [들어올 때의 자리 0~1, 높이] */
const DOTS = Array.from({ length: 18 }, (_, i) => [((i * 7) % 18) / 18, Y0 + 16 + ((i % 3) + 0.5) * 21] as const);

function Plate({ clock, p }: { clock: Clock; p: HallParams }) {
  useTime(clock);
  const up = hallPush(p.sign)[1]; // +1 이면 위
  /** 흐른 정도 u(0~1)에서의 자리. 평형 전에는 위로 휜다 */
  const at = (u: number, y: number): [number, number] => [p.sign > 0 ? X0 + 6 + (W - 12) * u : X1 - 6 - (W - 12) * u, p.steady ? y : Math.max(Y0 + 8, y - up * 75 * u * u)];
  const flow = (u0: number) => (u0 + clock.t / 6) % 1;
  const [tx, ty] = at(0.12 + 0.72 * clock.phase, MID + (p.steady ? 0 : 12));
  const mark = (x: number, y: number, plus: boolean) => <path key={`${x}`} d={`M${x - 4} ${y}H${x + 4}${plus ? `M${x} ${y - 4}V${y + 4}` : ''}`} stroke={plus ? 'var(--pole-n)' : 'var(--pole-s)'} strokeWidth={2.2} fill="none" />;
  const color = p.sign > 0 ? 'var(--pole-n)' : 'var(--pole-s)';
  const edge = Array.from({ length: 9 }, (_, i) => X0 + 20 + i * 26);
  return (
    <svg className="viz-svg" viewBox="0 0 360 206" role="img" aria-label="자계 속에 놓은 얇은 도체판, 그 속을 달리는 전하와 위아래 가장자리에 쌓인 전하">
      <rect x={X0} y={Y0} width={W} height={Y1 - Y0} fill="var(--m-copper)" fillOpacity={0.16} stroke="var(--m-copper)" strokeWidth={1.4} />
      {[0, 1, 2, 3, 4].flatMap((i) => [0, 1].map((j) => { const [x, y] = [X0 + 24 + i * 50, Y0 + 26 + j * 38]; return <path key={`${i}${j}`} d={`M${x - 4} ${y - 4}L${x + 4} ${y + 4}M${x - 4} ${y + 4}L${x + 4} ${y - 4}`} stroke="var(--ph-b)" strokeOpacity={0.55} strokeWidth={1.4} fill="none" />; }))}
      <Arrow x1={6} y1={MID} x2={48} y2={MID} color="var(--flow)" width={3} />
      <Arrow x1={311} y1={MID} x2={353} y2={MID} color="var(--flow)" width={3} />
      {DOTS.map(([u0, y], i) => { const [x, v] = at(flow(u0), y); return <circle key={i} cx={x} cy={v} r={2.8} fill={color} fillOpacity={0.55} />; })}
      {p.steady && edge.map((x) => mark(x, Y0 - 9, p.sign > 0))}
      {p.steady && edge.map((x) => mark(x, Y1 + 10, p.sign < 0))}
      <Arrow x1={tx} y1={ty} x2={tx + p.sign * 34} y2={ty} color="var(--ph-c)" width={2.6} />
      <Arrow x1={tx} y1={ty} x2={tx} y2={ty - up * 34} color="var(--force)" width={3.2} head={10} />
      {p.steady && <Arrow x1={tx} y1={ty} x2={tx} y2={ty + up * 34} color="var(--ph-a)" width={3.2} head={10} />}
      <circle cx={tx} cy={ty} r={7} fill={color} />
      <path d={`M${tx - 4} ${ty}H${tx + 4}${p.sign > 0 ? `M${tx} ${ty - 4}V${ty + 4}` : ''}`} stroke="#fff" strokeWidth={2} fill="none" />
      <g fontSize="12">
        <text x={6} y={MID - 14} fill="var(--flow)">전류 I</text>
        <text x={X0} y={22} fill="var(--ph-b)">×: 자속밀도 B가 화면 뒤로 들어간다</text>
        <text x={X0} y={186} fill="var(--text)">{p.steady ? `홀 전압: 위쪽이 ${p.sign > 0 ? '+' : '−'}, 아래쪽이 ${p.sign > 0 ? '−' : '+'}` : '아직 전하가 쌓이기 전'}</text>
      </g>
    </svg>
  );
}

/** 전류의 방향이 같으면 +전하도 전자도 같은 쪽으로 밀리므로, 가로로 생긴 전압의 부호가 흐르는 전하의 부호를 알려 준다 */
export default function HallEffect() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const { p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="홀 효과" host={host}>
      {() => (
        <div className="fig-body">
          <Plate clock={clock} p={p} />
          <p className="legend-row"><span style={{ color: 'var(--ph-c)' }}>■ 옆 화살표: 속도</span> <span style={{ color: 'var(--force)' }}>■ 위 화살표: 자계의 힘</span>{p.steady && <> <span style={{ color: 'var(--ph-a)' }}>■ 아래 화살표: 전계의 힘</span></>}</p>
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="시간" />
          <Guide {...guide} />
          <p className="fig-note">휘는 정도는 크게 부풀려 그렸다.</p>
        </div>
      )}
    </FigFrame>
  );
}
