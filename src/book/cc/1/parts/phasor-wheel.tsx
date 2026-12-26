import { Arrow } from '../../../../visuals/common/Arrow';
import { DEG } from '../complex.math';

export interface Spoke {
  name: string;
  color: string;
  /** 화살표 길이(px). 파형의 최댓값과 같다 */
  amp: number;
  /** ωt = 0 때의 각(도, 시계 반대 방향이 +) */
  phase: number;
}
const [CX, CY, X0, X1] = [80, 92, 172, 350];

/** 왼쪽의 도는 화살표와 오른쪽의 파형. 화살표 끝의 높이가 그 순간의 값이다 */
export function PhasorWheel({ turn, spokes, label }: { turn: number; spokes: readonly Spoke[]; label: string }) {
  const wt = turn * 360;
  const x = (a: number) => X0 + (a / 360) * (X1 - X0);
  return (
    <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label={label}>
      <circle cx={CX} cy={CY} r={64} fill="none" stroke="var(--line)" strokeDasharray="4 4" />
      <line x1={CX - 70} y1={CY} x2={X1} y2={CY} stroke="var(--line)" strokeWidth={1.4} />
      {[0, 180, 360].map((a) => (
        <g key={a}>
          <line x1={x(a)} y1={22} x2={x(a)} y2={162} stroke="var(--line)" strokeWidth={0.8} />
          <text x={x(a)} y={178} fontSize="12" textAnchor={a === 360 ? 'end' : 'middle'} fill="var(--muted)">{`${a}°`}</text>
        </g>
      ))}
      <line x1={x(wt)} y1={22} x2={x(wt)} y2={162} stroke="var(--muted)" strokeDasharray="3 3" />
      {spokes.map((s) => {
        const d = Array.from({ length: 121 }, (_, k) => `${k ? 'L' : 'M'}${x(k * 3).toFixed(1)} ${(CY - s.amp * Math.sin((k * 3 + s.phase) * DEG)).toFixed(1)}`).join('');
        return <path key={s.name} d={d} fill="none" stroke={s.color} strokeWidth={2} />;
      })}
      {spokes.map((s) => {
        const a = (wt + s.phase) * DEG;
        const [tx, ty] = [CX + s.amp * Math.cos(a), CY - s.amp * Math.sin(a)];
        return (
          <g key={s.name}>
            <line x1={tx} y1={ty} x2={x(wt)} y2={ty} stroke={s.color} strokeWidth={1} strokeDasharray="2 4" />
            <Arrow x1={CX} y1={CY} x2={tx} y2={ty} color={s.color} width={2.4} head={9} />
            <circle cx={x(wt)} cy={ty} r={4} fill={s.color} stroke="var(--surface)" strokeWidth={1.5} />
          </g>
        );
      })}
    </svg>
  );
}
