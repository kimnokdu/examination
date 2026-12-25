import { useId, useMemo } from 'react';
import { htmlSub } from '../visuals/common/sub';
import type { Clock } from './clock';
import { useTime } from './useClock';

const TAU = Math.PI * 2;
export interface Wave {
  label: string;
  color: string;
  /** 위상 ωt(rad)에 따른 값 */
  f: (wt: number) => number;
  /** 지금 값을 이름 옆에 적는 방법. 없으면 적지 않는다 */
  show?: (v: number) => string;
  dash?: boolean;
  /** 가로축과의 사이를 옅게 칠한다(넓이가 뜻을 갖는 파형) */
  fill?: boolean;
  off?: boolean;
}
const DEGREES: readonly (readonly [number, string])[] = [[0, '0°'], [Math.PI, '180°'], [TAU, '360°']];

/**
 * 시계를 따라가는 파형. 이름은 그래프 위에 따로 적어 움직이는 눈금선에 가리지 않는다.
 * turns: 시간 막대 한 바퀴에 그리는 주기 수, range: 세로 범위
 */
export function Waves({ clock, waves, range = [-1.1, 1.1], turns = 1, height = 132, ticks = DEGREES, label }: {
  clock: Clock; waves: readonly Wave[]; range?: readonly [number, number]; turns?: number; height?: number;
  ticks?: readonly (readonly [number, string])[]; label: string;
}) {
  useTime(clock);
  const wt = clock.phase * TAU * turns;
  const [x0, x1, y0, y1] = [12, 348, 8, height - 20];
  const clip = useId();
  const x = (v: number) => x0 + (v / (TAU * turns)) * (x1 - x0);
  const y = (v: number) => y1 - ((v - range[0]) / (range[1] - range[0])) * (y1 - y0);
  const zero = y(Math.min(range[1], Math.max(range[0], 0)));
  const lines = useMemo(() => {
    const n = Math.min(480, 120 * turns);
    return waves.map((w) => Array.from({ length: n + 1 }, (_, i) => { const v = (i / n) * TAU * turns; return `${i ? 'L' : 'M'}${x(v).toFixed(1)} ${y(w.f(v)).toFixed(1)}`; }).join(''));
  }, [waves, turns, height, range[0], range[1]]);
  return (
    <>
      <p className="legend-row">
        {waves.map((w) => (w.off ? null : <span key={w.label}><i className={w.dash ? 'dash' : undefined} style={{ background: w.color }} />{htmlSub(w.label)}{w.show && <output>{w.show(w.f(wt))}</output>}</span>))}
      </p>
      <svg className="viz-svg" viewBox={`0 0 360 ${height}`} role="img" aria-label={label}>
        <clipPath id={clip}><rect x={x0} y={y0 - 2} width={x1 - x0} height={y1 - y0 + 4} /></clipPath>
        {ticks.map(([v]) => <line key={v} x1={x(v)} y1={y0} x2={x(v)} y2={y1} stroke="var(--line)" strokeWidth={0.8} />)}
        <line x1={x0} y1={zero} x2={x1} y2={zero} stroke="var(--line)" strokeWidth={1.4} />
        <g clipPath={`url(#${clip})`}>
          {waves.map((w, i) => (w.off ? null : (
            <g key={w.label}>
              {w.fill && <path d={`${lines[i]}L${x1} ${zero}L${x0} ${zero}Z`} fill={w.color} opacity={0.16} />}
              <path d={lines[i]} fill="none" stroke={w.color} strokeWidth={2} strokeDasharray={w.dash ? '6 4' : undefined} />
            </g>
          )))}
        </g>
        <line x1={x(wt)} y1={y0} x2={x(wt)} y2={y1} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
        {waves.map((w) => (w.off ? null : <circle key={w.label} cx={x(wt)} cy={Math.min(y1, Math.max(y0, y(w.f(wt))))} r={4} fill={w.color} stroke="var(--surface)" strokeWidth={1.5} />))}
        {ticks.map(([v, name]) => <text key={v} x={x(v)} y={height - 5} fontSize="11" textAnchor={v === 0 ? 'start' : v >= TAU * turns - 0.01 ? 'end' : 'middle'} fill="var(--muted)">{name}</text>)}
      </svg>
    </>
  );
}
