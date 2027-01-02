/** 가로줄에 놓는 접점 기호(IEC 60617 꼴). 왼쪽 단자 (x−18, y), 오른쪽 단자 (x+18, y). 조작하면 날이 아래로 움직인다 */
export type Mover = 'relay' | 'push' | 'on' | 'off';

/** 날의 끝. a 는 위로 떠 있다가 내려와 닿고, b 는 받침에 닿아 있다가 아래로 떨어진다 */
const tip = (kind: 'a' | 'b', moved: boolean) => (kind === 'a' ? (moved ? [18, 0] : [14, -17]) : moved ? [13, 23] : [22, 10]);
export const closes = (kind: 'a' | 'b', moved: boolean) => (kind === 'a') === moved;

/** mover: push 손으로 누르고 저절로 돌아오는 단추, on 움직일 때 늦음(우산이 위로 볼록), off 돌아올 때 늦음(아래로 볼록) */
export function Contact({ x, y, kind, moved, mover = 'relay', color }: { x: number; y: number; kind: 'a' | 'b'; moved: boolean; mover?: Mover; color: string }) {
  const [tx, ty] = tip(kind, moved);
  const mx = x - 18 + (tx + 18) / 2, my = y + ty / 2;
  return (
    <g stroke={color} strokeWidth={2.2} fill="none">
      <path d={`M${x - 18} ${y}L${x + tx} ${y + ty}`} strokeWidth={2.8} />
      {kind === 'b' && <path d={`M${x + 18} ${y}V${y + 11}`} />}
      <circle cx={x - 18} cy={y} r={2.4} fill={color} />
      {mover === 'push' && <>
        <path d={`M${mx} ${my}V${my - 19}`} strokeWidth={1.6} strokeDasharray="4 3" />
        <path d={`M${mx - 9} ${my - 15}V${my - 21}H${mx + 9}V${my - 15}`} strokeWidth={1.8} />
      </>}
      {(mover === 'on' || mover === 'off') && <>
        <path d={`M${mx - 2.5} ${my}V${my - (mover === 'on' ? 21 : 13)}M${mx + 2.5} ${my}V${my - (mover === 'on' ? 21 : 13)}`} strokeWidth={1.4} />
        <path d={mover === 'on' ? `M${mx - 9} ${my - 13}A9 9 0 0 1 ${mx + 9} ${my - 13}` : `M${mx - 9} ${my - 22}A9 9 0 0 0 ${mx + 9} ${my - 22}`} strokeWidth={1.8} />
      </>}
    </g>
  );
}
