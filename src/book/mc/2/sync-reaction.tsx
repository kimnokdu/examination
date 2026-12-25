import { useRef } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Arrow } from '../../../visuals/common/Arrow';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { armatureAngle, RAD, REACTION, reactionName, reactionParts, rotorAt, TAU } from './sync-machine.math';
import type { SyncReactionParams } from './sync-reaction.scene';

const scene = () => import('./sync-reaction.scene');
const PERIOD = 8;
const VIEW: View = { az: 14, el: 10, dist: 8.7 };
const G: SyncReactionParams = { mode: 'generator', psi: 0, load: true, period: PERIOD };
const STEPS: { title: string; text: string; p: SyncReactionParams }[] = [
  { title: '무부하: 계자의 자계만 있다', p: { ...G, load: false }, text: '전기자에 전류가 없다. 계자의 자계가 회전자와 함께 돌고, 기전력 $e_a$ 는 N극이 도체 a 앞에 올 때 가장 크다.' },
  { title: '동상: 옆으로 비튼다', p: G, text: '전류가 기전력과 함께 봉우리에 오른다. 전기자의 자계는 N극보다 **90° 뒤**에서 따라 돈다. 주자속과 직각인 **교차자화작용**이다.' },
  { title: '90° 지상: 주자속을 깎는다', p: { ...G, psi: 90 }, text: '전류가 90° 늦으면 전기자의 자계도 90° 더 뒤로 가 계자와 **정반대**가 된다. 주자속이 주는 **감자작용**이다.' },
  { title: '90° 진상: 주자속을 더한다', p: { ...G, psi: -90 }, text: '전류가 90° 앞서면 전기자의 자계가 계자와 **같은 쪽**에 선다. 주자속이 느는 **증자작용**이다.' },
  { title: '전동기의 90° 지상은 증자', p: { ...G, mode: 'motor', psi: 90 }, text: '전동기는 전류가 들어가므로 도체의 점과 ×가 뒤바뀐다. 자계도 뒤집혀, 같은 지상 90°인데 이번에는 **증자작용**이다.' },
];

const [X0, X1, Y0, AMP] = [14, 212, 64, 36];
const [CX, CY, U] = [290, 74, 34];
const xOf = (wt: number) => X0 + (wt / TAU) * (X1 - X0);
const wave = (lag: number, h: number) => Array.from({ length: 73 }, (_, i) => { const wt = (i / 72) * TAU; return `${i ? 'L' : 'M'}${xOf(wt).toFixed(1)} ${(Y0 - h * Math.cos(wt - lag)).toFixed(1)}`; }).join('');

/** 자극 축 쪽으로 남은 자계와 작용의 이름 */
const result = (p: SyncReactionParams) => (p.load
  ? `자극 축 쪽의 자계 ${100 + Math.round(reactionParts(p.psi * RAD, p.mode, REACTION).d * 100)}%: ${reactionName(p.psi, p.mode)}`
  : '자극 축 쪽의 자계 100%');

/** a상의 기전력과 전류, 같은 순간에 더한 두 자계 */
function Panel({ clock, p }: { clock: Clock; p: SyncReactionParams }) {
  useTime(clock);
  const wt = clock.phase * TAU;
  const psi = p.psi * RAD;
  const r = rotorAt(wt);
  const a = armatureAngle(wt, psi, p.mode);
  // 세 화살표가 거의 한 줄에 놓이면(60°를 넘으면) 서로 덮으므로, 그때만 합과 전기자의 화살표를 양옆으로 비켜 놓는다
  const gap = 6 * Math.max(0, (Math.abs(p.psi) - 60) / 30);
  const arrow = (len: number, ang: number, [x, y]: readonly [number, number], shift: number) => {
    const [x1, y1] = [x - shift * Math.sin(r), y - shift * Math.cos(r)];
    return { x1, y1, x2: x1 + len * Math.cos(ang), y2: y1 - len * Math.sin(ang) };
  };
  const field = arrow(U, r, [CX, CY], 0);
  const arm = arrow(U * REACTION, a, [field.x2, field.y2], gap);
  const [sx, sy] = [Math.cos(r) + REACTION * Math.cos(a), Math.sin(r) + REACTION * Math.sin(a)];
  const sum = arrow(U * Math.hypot(sx, sy), Math.atan2(sy, sx), [CX, CY], -gap);
  return (
    <svg className="viz-svg" viewBox="0 0 360 132" role="img" aria-label="a상의 기전력과 전류의 파형, 계자와 전기자의 자계를 더한 벡터">
      <text x={X0} y={12} fontSize="13" fontWeight={700} fill="var(--text)">{result(p)}</text>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--line)" strokeWidth={1.2} />
      <path d={wave(0, AMP)} fill="none" stroke="var(--text)" strokeWidth={2} />
      {p.load && <path d={wave(psi, AMP * 0.7)} fill="none" stroke="var(--flow)" strokeWidth={2} strokeDasharray="6 4" />}
      <line x1={xOf(wt)} y1={24} x2={xOf(wt)} y2={104} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
      <circle cx={xOf(wt)} cy={Y0 - AMP * Math.cos(wt)} r={4} fill="var(--text)" />
      {p.load && <circle cx={xOf(wt)} cy={Y0 - AMP * 0.7 * Math.cos(wt - psi)} r={4} fill="var(--flow)" />}
      <text x={X0} y={124} fontSize="12" fill="var(--text)">{svgSub('실선 e_a')}</text>
      {p.load && <text x={X0 + 70} y={124} fontSize="12" fill="var(--flow)">{svgSub(`점선 i_a(${p.mode === 'motor' ? '들어감' : '나옴'} +)`)}</text>}
      <circle cx={CX} cy={CY} r={U} fill="none" stroke="var(--line)" strokeWidth={1.2} strokeDasharray="4 3" />
      <Arrow {...field} color="var(--ph-b)" width={3} />
      {p.load && <Arrow {...arm} color="var(--ph-c)" width={3} />}
      {p.load && <Arrow {...sum} color="var(--text)" width={2.2} head={8} />}
    </svg>
  );
}

/** 전류의 위상을 바꾸면 전기자의 자계가 자극에서 보아 돌아가, 비틀거나 깎거나 더한다 */
export default function SyncReaction() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="전류의 위상과 전기자 반작용" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEW} big={big} aspect={0.56} label="2극 동기기의 앞면에서 계자의 자계와 전기자 전류가 만든 자계가 함께 도는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--ph-b)' }} />계자의 자계</span>{p.load && <><span><i style={{ background: 'var(--ph-c)' }} />전기자의 자계</span><span><i style={{ background: 'var(--text)' }} />합</span></>}</p>
            <Panel clock={clock} p={p} />
            {p.load && <Slider label="전류의 위상" min={-90} max={90} step={5} value={p.psi} onChange={(psi) => change({ psi })} format={(v) => (v === 0 ? '동상' : `${Math.abs(v)}° ${v > 0 ? '지상' : '진상'}`)} />}
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Guide {...guide} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
