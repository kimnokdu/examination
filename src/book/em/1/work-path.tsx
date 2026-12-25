import { useRef } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuide } from '../../Guide';
import { A, along, B, force, stairs, WAYS, type Pt, type Route, type Stair } from './work-path.math';

const total = (r: Route) => WAYS[r].s[WAYS[r].s.length - 1];
/** 한 바퀴 길에서 B 에 닿는 자리 */
const TURN_BACK = total('bent') / total('loop');

const STEPS: { title: string; text: string; route: Route; stairs: Stair[] }[] = [
  { title: '다가간 뒤 돌기', route: 'bent', stairs: stairs(WAYS.bent, 1),
    text: '곧장 다가간 뒤 거리를 지키며 B까지 돈다. 다가갈 때는 미는 힘을 거스르므로 일이 쌓인다. 돌 때는 힘이 늘 **직각**이라 일이 0이다.' },
  { title: '비스듬한 길', route: 'straight', stairs: stairs(WAYS.straight, 8),
    text: '잘게 나누면 다가가기와 돌기가 번갈아 이어진 **계단**이다. 다가간 것만 모으면 첫째 길과 똑같이 3 m에서 1 m까지다. 그래서 일도 같다.' },
  { title: 'Q를 돌아가는 길', route: 'far', stairs: stairs(WAYS.far, 18),
    text: 'B보다 가까이 갔다가 물러난다. 물러날 때는 전계가 밀어 주므로 더 들인 일을 **돌려받는다.** 길이는 두 배가 넘지만 끝에서는 역시 6 J이다.' },
  { title: '한 바퀴 돌아오기', route: 'loop', stairs: [...stairs(WAYS.loop, 1, 0, TURN_BACK), ...stairs(WAYS.loop, 8, TURN_BACK, 1)],
    text: '첫째 길로 갔다가 둘째 길로 돌아온다. 돌아오는 동안 전계가 밀어 주어 들인 6 J을 모두 돌려받는다. 제자리에 오면 일의 합은 **0**이다.' },
];

const [X0, Y0, S] = [121, 106, 62];
const px = ([x, y]: Pt): Pt => [X0 + S * x, Y0 - S * y];
const at = (r: number, a: number) => px([r * Math.cos(a), r * Math.sin(a)]).map((v) => v.toFixed(1)).join(' ');
const RAYS = Array.from({ length: 12 }, (_, i) => ((15 + 30 * i) * Math.PI) / 180);
/** 계단으로 나누기 전의 길. from 부터 끝까지 */
const track = (route: Route, from: number) => Array.from({ length: 121 }, (_, i) => { const [x, y] = px(along(WAYS[route], from + ((1 - from) * i) / 120).at); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');
const PUSH = 3.4; // 1 N 을 3.4 눈금으로
const BALL = 7;

const s = makeScale({ x0: 30, x1: 346, y0: 24, y1: 102 }, [0, 7], [0, 10]);
/** 움직인 거리에 따른 일. upTo 는 그릴 만큼(길 전체가 1) */
function curve(route: Route, upTo = 1): string {
  const n = Math.max(1, Math.ceil(160 * upTo));
  return Array.from({ length: n + 1 }, (_, i) => { const p = along(WAYS[route], (upTo * i) / n); return `${i ? 'L' : 'M'}${s.x(p.s).toFixed(1)} ${s.y(p.w).toFixed(1)}`; }).join('');
}
const WHOLE = Object.fromEntries(STEPS.map(({ route }) => [route, curve(route)])) as Record<Route, string>;

/** 시간 막대 한 바퀴의 처음과 끝에는 잠깐 머문다 */
const progress = (phase: number) => Math.min(1, Math.max(0, (phase - 0.04) / 0.8));

function Drawing({ clock, step }: { clock: Clock; step: number }) {
  useTime(clock);
  const { route, stairs: steps } = STEPS[step];
  const u = progress(clock.phase);
  const now = along(WAYS[route], u);
  const [x, y] = px(now.at);
  const f = force(now.at);
  const size = Math.hypot(...f);
  const [ux, uy] = [f[0] / size, -f[1] / size];
  const before = STEPS.slice(0, step).filter(() => route !== 'loop').map((p) => p.route);
  return (
    <>
      <p className="legend-row">
        <span><i style={{ background: 'var(--flow)' }} />다가가기</span>
        <span><i className="dash" style={{ background: 'var(--flow)' }} />물러나기</span>
        <span><i style={{ background: 'var(--muted)' }} />돌기</span>
        <span><i style={{ background: 'var(--force)' }} />힘</span>
      </p>
      <svg className="viz-svg" viewBox="0 0 360 211" role="img" aria-label="점전하 Q 옆에서 +1 C이 A에서 B로 옮겨 가는 길">
        {RAYS.map((a) => <path key={a} d={`M${at(0.3, a)}L${at(4, a)}`} stroke="var(--line)" strokeWidth={1} />)}
        {[1, 3].map((r) => <circle key={r} cx={X0} cy={Y0} r={S * r} fill="none" stroke="var(--line)" strokeWidth={1.6} strokeDasharray="4 4" />)}
        <g fill="none" strokeLinecap="round">
          {steps.map((c, i) => {
            const done = u > c.u;
            return (
              <g key={i} opacity={done ? 1 : 0.3}>
                <path d={`M${at(c.r1, c.a0)}A${S * c.r1} ${S * c.r1} 0 0 ${c.a1 > c.a0 ? 0 : 1} ${at(c.r1, c.a1)}`} stroke="var(--muted)" strokeWidth={2} />
                <path d={`M${at(c.r0, c.a0)}L${at(c.r1, c.a0)}`} stroke="var(--flow)" strokeWidth={3.4} {...(c.r1 > c.r0 && { strokeDasharray: '3 3', strokeLinecap: 'butt' })} />
              </g>
            );
          })}
        </g>
        {route !== 'bent' && <path d={track(route, route === 'loop' ? TURN_BACK : 0)} fill="none" stroke="var(--pole-n)" strokeWidth={1.2} />}
        <circle cx={X0} cy={Y0} r={13} fill="var(--pole-n)" />
        <text className="on-fill" x={X0} y={Y0 + 5} fontSize="14" fontWeight={700} textAnchor="middle" fill="#fff">+Q</text>
        {([[A, 25, 0, 'A', '3 m'], [B, -11, 23, 'B', '1 m']] as const).map(([p, dx, dy, name, far]) => (
          <g key={name} textAnchor="middle" fill="var(--text)">
            <circle cx={px(p)[0]} cy={px(p)[1]} r={4} />
            <text x={px(p)[0] + dx} y={px(p)[1] + dy} fontSize="14" fontWeight={700}>{name}</text>
            <text x={px(p)[0] + dx} y={px(p)[1] + dy + 14} fontSize="12">{far}</text>
          </g>
        ))}
        <Arrow x1={x + ux * BALL} y1={y + uy * BALL} x2={x + ux * (BALL + PUSH * size)} y2={y + uy * (BALL + PUSH * size)} color="var(--force)" width={3} head={10} />
        <circle cx={x} cy={y} r={BALL} fill="var(--pole-n)" stroke="var(--surface)" strokeWidth={1.5} />
        <path d={`M${x - 3.5} ${y}L${x + 3.5} ${y}M${x} ${y - 3.5}L${x} ${y + 3.5}`} stroke="#fff" strokeWidth={1.6} />
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 134" role="img" aria-label="움직인 거리에 따라 쌓인 일">
        <text x={248} y={14} fontSize="13" textAnchor="end" fill="var(--text)">Q까지 {Math.hypot(...now.at).toFixed(2)} m</text>
        <text x={346} y={14} fontSize="13" fontWeight={700} textAnchor="end" fill="var(--flow)">한 일 {Math.abs(now.w).toFixed(1)} J</text>
        <Axes s={s} xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} yTicks={[0, 3, 6, 9]} xLabel="움직인 거리 [m]" yLabel="일 [J]" />
        <path d={`M${s.box.x0} ${s.y(6)}H${s.box.x1}`} stroke="var(--text)" strokeWidth={1} strokeDasharray="4 3" />
        {before.map((r) => (
          <g key={r} fill="none" stroke="var(--muted)" strokeWidth={1.6}>
            <path d={WHOLE[r]} />
            <circle cx={s.x(total(r))} cy={s.y(6)} r={3.5} fill="var(--surface)" />
          </g>
        ))}
        {before.length > 0 && <text x={s.x(total('bent')) + 2} y={s.y(6) - 8} fontSize="12" fill="var(--muted)">앞의 길</text>}
        <path d={WHOLE[route]} fill="none" stroke="var(--flow)" strokeWidth={2.4} opacity={0.25} />
        <path d={curve(route, Math.max(u, 0.001))} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
        <circle cx={s.x(now.s)} cy={s.y(now.w)} r={5} fill="var(--flow)" stroke="var(--surface)" strokeWidth={1.5} />
      </svg>
    </>
  );
}

/** 길을 어떻게 잡아도 끝에 닿으면 들인 일이 같다. Q 에 다가간 조각만 일로 쌓이기 때문이다 */
export default function WorkPath() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [step, go] = useGuide(STEPS.length);
  return (
    <FigFrame title="+1 C을 A에서 B로 옮기는 일" host={host}>
      {() => (
        <div className="fig-body">
          <Drawing clock={clock} step={step} />
          <TimeBar clock={clock} format={(q) => `${(progress(q) * total(STEPS[step].route)).toFixed(1)} m`} label="움직인 거리" />
          <Guide steps={STEPS} at={step} onGo={(i) => { clock.seek(0); go(i); }} />
        </div>
      )}
    </FigFrame>
  );
}
