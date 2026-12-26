import { useMemo, useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { motionNote, phaseCurrents, resultant, withPhases, withPoles } from './rotating-field.math';
import type { FieldParams } from './rotating-field.scene';

const scene = () => import('./rotating-field.scene');
const PERIOD = 6;
const deg = (p: number) => `${Math.round(p * 360)}°`;
const TAU = Math.PI * 2;

const ON = { a: true, b: true, c: true };
const FRONT: View = { az: 0, el: 0, dist: 8.8 };
const TILT: View = { az: 24, el: 16, dist: 9.6 };
/** 이 그림에는 회전자를 돌리지 않는다 */
const STILL = { cage: false, slip: 0 };
type Step = { title: string; text: string; p: FieldParams; view: View };
const STEPS: Step[] = [
  { title: 'a상에만 전류를 흘린다', view: FRONT, p: { ...STILL, on: { a: true, b: false, c: false }, poles: 2, seq: 1, show: { each: true, sum: false, flux: false, poles: false } },
    text: '코일 a–a′ 하나는 **제자리에서 커졌다 작아졌다** 하는 자계만 만든다. 방향은 코일 면에 수직인 가로축뿐이고, 돌지는 않는다. 이런 자계를 **교번자계**라고 한다.' },
  { title: '120°씩 떨어진 b, c상도 켠다', view: FRONT, p: { ...STILL, on: ON, poles: 2, seq: 1, show: { each: true, sum: false, flux: false, poles: false } },
    text: '세 코일은 공간에서 120°씩 떨어져 있고, 전류도 시간으로 120°씩 늦다. 각 상의 화살표는 여전히 자기 축 위에서만 움직인다.' },
  { title: '세 화살표를 더한다', view: FRONT, p: { ...STILL, on: ON, poles: 2, seq: 1, show: { each: true, sum: true, flux: false, poles: false } },
    text: '벡터로 더하면 **길이가 늘 1.5배로 같고 방향만 도는** 화살표가 된다. 이것이 회전자계다. 아래 오른쪽 그림에서 세 화살표를 이어 붙여 확인할 수 있다.' },
  { title: '자속과 자극으로 본다', view: TILT, p: { ...STILL, on: ON, poles: 2, seq: 1, show: { each: false, sum: false, flux: true, poles: true } },
    text: '화살촉이 달린 가는 선이 자속이다. 고정자의 N극에서 나와 회전자를 지나 S극으로 들어간다. 코일은 움직이지 않는데 N극과 S극이 고정자 안쪽을 따라 돈다. **전류가 한 주기 변하면 2극 자계는 한 바퀴 돈다.**' },
  { title: '4극으로 바꾼다', view: TILT, p: { ...STILL, on: ON, poles: 4, seq: 1, show: { each: false, sum: false, flux: true, poles: true } },
    text: '코일을 두 배로 촘촘히 놓으면 자극이 네 개가 된다. 전류 한 주기 동안 N극은 옆의 N극 자리까지만, 곧 **반 바퀴**만 간다. 극수가 늘수록 자계는 느리게 돈다.' },
  { title: '두 상을 바꾼다', view: TILT, p: { ...STILL, on: ON, poles: 2, seq: -1, show: { each: false, sum: false, flux: true, poles: true } },
    text: 'b상과 c상의 전원선을 서로 바꾸면 자계가 **반대로** 돈다. 3상 전동기의 회전 방향을 바꿀 때 세 선 가운데 두 선만 바꾸는 까닭이다.' },
];

const COL = { a: 'var(--ph-a)', b: 'var(--ph-b)', c: 'var(--ph-c)' };
const [X0, X1, Y0, AMP] = [14, 226, 62, 42];
const xOf = (wt: number) => X0 + (wt / TAU) * (X1 - X0);
const path = (ph: 'a' | 'b' | 'c', seq: 1 | -1) => Array.from({ length: 73 }, (_, i) => { const wt = (i / 72) * TAU; return `${i ? 'L' : 'M'}${xOf(wt).toFixed(1)} ${(Y0 - AMP * phaseCurrents(wt, seq)[ph]).toFixed(1)}`; }).join('');

/** 3상 전류의 파형과, 같은 순간의 벡터 합 */
function Waves({ clock, p }: { clock: Clock; p: FieldParams }) {
  const t = useTime(clock);
  const wt = ((t % PERIOD) / PERIOD) * TAU;
  const i = phaseCurrents(wt, p.seq);
  const d = useMemo(() => ({ a: path('a', p.seq), b: path('b', p.seq), c: path('c', p.seq) }), [p.seq]);
  const all = p.on.a && p.on.b && p.on.c;
  const [cx, cy, u] = [296, 62, 32];
  const axis = { a: 0, b: TAU / 3, c: (2 * TAU) / 3 } as const;
  let [x, y] = [cx, cy];
  const chain = (['a', 'b', 'c'] as const).map((ph) => {
    const v = p.on[ph] ? i[ph] : 0;
    const from = [x, y];
    x += u * v * Math.cos(axis[ph]); y -= u * v * Math.sin(axis[ph]);
    return { ph, from, to: [x, y] };
  });
  const r = resultant(wt, p.seq);
  const end = all ? [cx + u * r.x, cy - u * r.y] : [x, y];
  const head = (fx: number, fy: number, tx: number, ty: number, s: number) => { const a = Math.atan2(ty - fy, tx - fx); return `M${tx} ${ty}L${tx - s * Math.cos(a - 0.45)} ${ty - s * Math.sin(a - 0.45)}L${tx - s * Math.cos(a + 0.45)} ${ty - s * Math.sin(a + 0.45)}Z`; };
  return (
    <svg className="viz-svg" viewBox="0 0 360 124" role="img" aria-label="세 상의 전류 파형과 벡터 합">
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--line)" strokeWidth={1.2} />
      {[0, 120, 240, 360].map((a) => <text key={a} x={xOf((a / 360) * TAU)} y={120} fontSize="12" textAnchor={a === 0 ? 'start' : a === 360 ? 'end' : 'middle'} fill="var(--muted)">{a}°</text>)}
      {(['c', 'b', 'a'] as const).map((ph) => <path key={ph} d={d[ph]} fill="none" stroke={COL[ph]} strokeWidth={2} opacity={p.on[ph] ? 1 : 0.18} />)}
      <line x1={xOf(wt)} y1={18} x2={xOf(wt)} y2={106} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
      {(['c', 'b', 'a'] as const).filter((ph) => p.on[ph]).map((ph) => <circle key={ph} cx={xOf(wt)} cy={Y0 - AMP * i[ph]} r={4.2} fill={COL[ph]} stroke="var(--bg)" strokeWidth={1.5} />)}
      {(['a', 'b', 'c'] as const).map((ph, k) => <text key={ph} x={X0 + 4 + k * 26} y={12} fontSize="12" fontWeight={700} fill={COL[ph]} opacity={p.on[ph] ? 1 : 0.35}>i<tspan dy="0.28em" fontSize="0.75em">{ph}</tspan></text>)}
      {/* 벡터의 합은 전류의 위상으로 돌므로 2극에서만 실제 방향과 같다. 다른 극수에서는 자리만 남기고 감춘다 */}
      <g visibility={p.poles === 2 ? undefined : 'hidden'}>
      <circle cx={cx} cy={cy} r={u * 1.5} fill="none" stroke="var(--line)" strokeWidth={1.2} strokeDasharray="4 3" />
      {chain.map(({ ph, from, to }) => (
        <g key={ph} stroke={COL[ph]} fill={COL[ph]}>
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeWidth={2.4} />
          {Math.hypot(to[0] - from[0], to[1] - from[1]) > 7 && <path d={head(from[0], from[1], to[0], to[1], 7)} stroke="none" />}
        </g>
      ))}
      <g stroke="var(--text)" fill="var(--text)">
        <line x1={cx} y1={cy} x2={end[0]} y2={end[1]} strokeWidth={3} />
        {Math.hypot(end[0] - cx, end[1] - cy) > 9 && <path d={head(cx, cy, end[0], end[1], 10)} stroke="none" />}
      </g>
      <text x={cx} y={120} fontSize="12" textAnchor="middle" fill="var(--muted)">{all ? '한 상 최댓값의 1.5배' : '이어 붙인 합'}</text>
      </g>
    </svg>
  );
}

/** 3상 전류가 만드는 회전자계 */
export default function RotatingField() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="3상 전류가 만드는 회전자계" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.68} label="고정자 단면에서 세 상의 자계 화살표와 합성 자계가 도는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={deg} label="전류의 위상 ωt" />
            <Waves clock={clock} p={p} />
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <div className="fig-row" style={{ gridTemplateColumns: '2.8em 1fr' }}><span>켠 상</span><Seg label="켠 상" options={[{ value: 'a', label: 'a만' }, { value: 'ab', label: 'a+b' }, { value: 'abc', label: '모두' }]} value={p.on.c ? 'abc' : p.on.b ? 'ab' : 'a'} onChange={(v) => change(withPhases(v, p))} /></div>
              <div className="fig-row" style={{ gridTemplateColumns: '2.8em 1fr' }}>
                <span>극수</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 8px' }}>
                  <Seg label="극수" options={[{ value: 2, label: '2극' }, { value: 4, label: '4극' }, { value: 6, label: '6극' }]} value={p.poles} onChange={(poles) => change(withPoles(poles))} />
                  <div className="seg"><button type="button" aria-pressed={p.seq === -1} onClick={() => change({ seq: p.seq === 1 ? -1 : 1 })}>선 바꿈</button></div>
                </div>
              </div>
              <p className="muted small">{motionNote(p, 60, 60 * PERIOD)}</p>
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
