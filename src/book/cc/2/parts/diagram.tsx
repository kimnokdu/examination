import { Arrow } from '../../../../visuals/common/Arrow';
import { Txt, Wire, type Pt } from '../../../../visuals/common/symbols';

/** 블록선도의 부품: 블록, 가산점, 인출점, 신호선. 신호는 전류가 아니므로 색은 글자색을 쓴다 */

/** 가운데가 (x, y) 인 블록. den 이 있으면 분수로 적는다 */
export function Block({ x, y, w, h = 30, num, den, color = 'currentColor' }: { x: number; y: number; w: number; h?: number; num: string; den?: string; color?: string }) {
  const tall = den ? Math.max(h, 38) : h;
  return (
    <g>
      <rect x={x - w / 2} y={y - tall / 2} width={w} height={tall} rx={4} fill="var(--surface)" stroke={color} strokeWidth={1.6} />
      {den ? (
        <>
          <Txt x={x} y={y - 4} color={color}>{num}</Txt>
          <line x1={x - w / 2 + 6} y1={y} x2={x + w / 2 - 6} y2={y} stroke={color} strokeWidth={1.2} />
          <Txt x={x} y={y + 14} color={color}>{den}</Txt>
        </>
      ) : <Txt x={x} y={y + 4} size={13} color={color}>{num}</Txt>}
    </g>
  );
}

/** 가산점. 부호는 그림에서 따로 적는다 */
export function Sum({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={9} fill="var(--surface)" stroke="currentColor" strokeWidth={1.6} />
      <path d={`M${x - 4} ${y}L${x + 4} ${y}M${x} ${y - 4}L${x} ${y + 4}`} stroke="var(--muted)" strokeWidth={1.2} fill="none" />
    </g>
  );
}

export const Takeoff = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r={3.2} fill="currentColor" />;

/** 꺾인 신호선. 마지막 마디에 화살촉을 단다 */
export function Signal({ pts }: { pts: readonly Pt[] }) {
  const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
  return (
    <g>
      {pts.length > 2 && <Wire pts={pts.slice(0, -1)} width={1.6} />}
      <Arrow x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} width={1.6} head={8} />
    </g>
  );
}
