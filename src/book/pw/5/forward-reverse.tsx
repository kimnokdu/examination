import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { direction, REV_IDLE, revRun, revToggle, type RevState } from './motor.math';
import { Coil, Contact, Line } from './parts/relay';

const STEPS: { title: string; text: string; p: RevState }[] = [
  { title: '정지', text: '두 접촉기가 모두 떨어져 있다. 주회로에서 MCR의 출력은 R과 T가 엇갈려 U, W에 닿는다.', p: REV_IDLE },
  { title: '정회전 단추', text: 'MCF가 붙는다. R, S, T가 차례대로 U, V, W에 닿아 정회전한다. 동시에 MCR 길의 MCF-b가 열린다.', p: revRun('f') },
  { title: '손을 뗀다', text: 'MCF-a로 자기유지한다. 반대편의 MCF-b는 계속 열려 있다.', p: revRun('f', 'f') },
  { title: '도는 중에 역회전 단추', text: '단추를 눌러도 MCF-b가 열려 있어 MCR은 붙지 않는다. 두 접촉기가 함께 붙으면 R상과 T상이 단락된다. 이를 막는 것이 인터록이다.', p: revRun('f', 'f', 'r') },
  { title: '정지한 뒤 역회전', text: '정지 단추로 MCF를 떼면 MCF-b가 다시 닫힌다. 그때 역회전 단추를 누르면 MCR이 붙어 거꾸로 돈다.', p: revRun('f', 'f', 'off', 'off', 'r', 'r') },
];
const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const Y = [20, 40, 60];
const YR = [96, 116, 136];
/** 아래 접촉기 MCR 의 출력이 올라가 붙는 자리: R→W, S→V, T→U */
const UP = [{ x: 200, to: 60 }, { x: 214, to: 40 }, { x: 228, to: 20 }];

/** 두 상을 바꾸어 넣으면 거꾸로 돌고, 반대편 b접점이 두 접촉기가 함께 붙는 것을 막는다는 것을 알게 된다 */
export default function ForwardReverse() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(4, host);
  const t = useTime(clock);
  const { p, change, guide } = useGuided(STEPS);
  const at = t * 30;
  const dir = direction(p);
  const angle = dir * clock.phase * 4 * 2 * Math.PI;
  const live = p.mcf || p.mcr;
  const press = (key: 'f' | 'r' | 'off') => change(revToggle(p, key));
  const phase = (d: string, on: boolean, i: number, key?: string) => <Line key={key} d={d} live={on} at={at} color={COLORS[i]} />;
  return (
    <FigFrame title="정·역 운전과 인터록" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 148" role="img" aria-label="두 전자접촉기로 두 상을 바꾸는 주회로">
            {Y.map((y, i) => {
              const tap = 60 + i * 15;
              return (
                <g key={y}>
                  <text x={8} y={y + 4} fontSize="12" fill={COLORS[i]}>{'RST'[i]}</text>
                  {phase(`M20 ${y}L${tap} ${y}`, live, i)}
                  {phase(`M${tap} ${y}L140 ${y}`, p.mcf, i)}
                  <path d={p.mcf ? `M140 ${y}L164 ${y}` : `M140 ${y}L160 ${y - 9}`} fill="none" stroke={COLORS[i]} strokeWidth={p.mcf ? 4 : 1.6} />
                  {phase(`M164 ${y}L${UP[2 - i].x} ${y}`, p.mcf, i)}
                  {phase(`M${tap} ${y}L${tap} ${YR[i]}L140 ${YR[i]}`, p.mcr, i)}
                  <path d={p.mcr ? `M140 ${YR[i]}L164 ${YR[i]}` : `M140 ${YR[i]}L160 ${YR[i] - 9}`} fill="none" stroke={COLORS[i]} strokeWidth={p.mcr ? 4 : 1.6} />
                  {phase(`M164 ${YR[i]}L${UP[i].x} ${YR[i]}L${UP[i].x} ${UP[i].to}`, p.mcr, i)}
                  <circle cx={tap} cy={y} r={3} fill={COLORS[i]} />
                </g>
              );
            })}
            {/* 두 길이 만난 뒤 전동기까지. 색은 그때 흐르는 상의 색 */}
            {UP.map((u, k) => {
              const i = 2 - k;
              const from = p.mcr ? UP[k].x : UP[2 - i].x;
              const shown = p.mcr ? 2 - i : i;
              return (
                <g key={u.to}>
                  <Line d={`M${from} ${Y[i]}L280 ${Y[i]}`} live={live} at={at} color={live ? COLORS[shown] : 'var(--muted)'} />
                  <circle cx={UP[2 - i].x} cy={Y[i]} r={3} fill="var(--text)" />
                  <text x={262} y={Y[i] - 5} fontSize="12" textAnchor="middle" fill="var(--text)">{'UVW'[i]}</text>
                </g>
              );
            })}
            <circle cx={312} cy={40} r={32} fill="var(--surface)" stroke="var(--text)" strokeWidth={live ? 3.5 : 1.6} />
            <text x={312} y={45} fontSize="14" textAnchor="middle" fill="var(--text)">M</text>
            <circle cx={312 + 23 * Math.sin(angle)} cy={40 - 23 * Math.cos(angle)} r={4.5} fill="var(--flow)" opacity={live ? 1 : 0.25} />
            <text x={312} y={92} fontSize="12" textAnchor="middle" fill="var(--text)">{dir > 0 ? '정회전' : dir < 0 ? '역회전' : '정지'}</text>
            <text x={118} y={14} fontSize="12" textAnchor="middle" fill="var(--text)">MCF</text>
            <text x={118} y={90} fontSize="12" textAnchor="middle" fill="var(--text)">MCR</text>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 194" role="img" aria-label="정회전과 역회전 누름단추, 자기유지 접점, 인터록 접점의 조작회로">
            <path d="M20 8L340 8M20 188L340 188" stroke="var(--text)" strokeWidth={1.8} />
            <Line d="M180 8L180 26" live={live} at={at} />
            <Contact x={180} y={36} kind="b" closed={!p.off} live={live} label="정지" button pressed={p.off} />
            <Line d="M180 46L180 58" live={live} at={at} />
            <Line d="M180 58L70 58L70 68" live={p.mcf} at={at} />
            <Line d="M180 58L250 58L250 68" live={p.mcr} at={at} />
            {([['f', 70, p.mcf, p.f, p.mcr, '정', 'MCF', 'MCR'], ['r', 250, p.mcr, p.r, p.mcf, '역', 'MCR', 'MCF']] as const).map(([key, x, own, pressed, other, name, mine, theirs]) => (
              <g key={key}>
                <Line d={`M${x} 68L${x} 80`} live={own && pressed} at={at} />
                <Line d={`M${x} 68L${x + 56} 68L${x + 56} 80`} live={own} at={at} />
                <Contact x={x} y={90} kind="a" closed={pressed} live={own && pressed} label={name} button pressed={pressed} />
                <Contact x={x + 56} y={90} kind="a" closed={own} live={own} label={`${mine}-a`} />
                <Line d={`M${x} 100L${x} 112`} live={own && pressed} at={at} />
                <Line d={`M${x + 56} 100L${x + 56} 112L${x} 112`} live={own} at={at} />
                <Line d={`M${x} 112L${x} 122`} live={own} at={at} />
                <Contact x={x} y={132} kind="b" closed={!other} live={own} label={`${theirs}-b`} />
                <Line d={`M${x} 142L${x} 150`} live={own} at={at} />
                <Coil x={x} y={167} live={own} label={mine} r={17} />
                <Line d={`M${x} 184L${x} 188`} live={own} at={at} />
              </g>
            ))}
          </svg>
          <div className="chips">
            <button type="button" aria-pressed={p.f} onClick={() => press('f')}>정회전 누름</button>
            <button type="button" aria-pressed={p.r} onClick={() => press('r')}>역회전 누름</button>
            <button type="button" aria-pressed={p.off} onClick={() => press('off')}>정지 누름</button>
          </div>
          <Guide {...guide} />
          <TimeBar clock={clock} format={(q) => `${(q * 4).toFixed(1)}초`} />
          <p className="fig-note">켜진 단추를 다시 누르면 손을 뗀 것이다. 정·역 단추를 함께 누른 채 정지를 떼면 이 그림은 MCF를 붙이지만, 실제로는 먼저 붙는 쪽이 이겨 어느 쪽일지 정해지지 않는다.</p>
        </div>
      )}
    </FigFrame>
  );
}
