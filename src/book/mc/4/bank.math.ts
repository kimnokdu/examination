import { N, ends, kinds, type Conn } from './connection.math';

/** 세 대 잇기 그림의 배선. x 는 오른쪽, y 위, z 앞. 1차는 뒤(z<0), 2차는 앞(z>0) */
export type P3 = [number, number, number];
export const X = [-2.1, 0, 2.1];
export const TOP = 0.82;
export const Z = 0.32;
/**
 * 선 a, b, c 모선의 끝 [1차(왼쪽), 2차(오른쪽)]. 선마다 길이를 다르게 해 돌려 보아도 이름이 제 선 끝에 붙게 한다.
 * 2차는 뒤에서 보아도 통 옆으로 나오게 길게 뺀다.
 */
export const ENDS = [[-2.9, -3.2, -3.5], [3.25, 3.6, 3.95]];
/** 선의 반지름 */
export const WIRE = 0.04;
/** 모선의 앞뒤 자리와 높이 [1차, 2차][선 a, b, c, 중성선] */
export const BUS_Z = [[1.0, 1.2, 1.4, 0.66], [0.95, 1.45, 1.95, 0.66]];
/**
 * 1차 모선은 높이를 크게 벌린다(뒤에서 보아도 세 선이 겹치지 않는다).
 * 2차 모선은 앞쪽 아래에 둔다(위에 두면 처음 자리에서 세 선이 겹친다).
 */
export const BUS_Y = [[1.45, 2.2, 3.2, 1.1], [-0.85, -0.85, -0.85, 1.0]];
/** 2차의 상 선이 앞으로 나오는 높이. 중성선 위로 넘어간다 */
const OVER = 1.38;

/** 결선의 한쪽(0 = 1차, 1 = 2차)에 그릴 선분과 이음점. node 는 선의 번호(3 = 중성선) */
export function wiring(conn: Conn, s: 0 | 1) {
  const kind = kinds(conn)[s];
  const front = s === 1;
  const zs = front ? 1 : -1;
  const segs: { node: number; a: P3; b: P3 }[] = [];
  const dots: { node: number; at: P3 }[] = [];
  // 1차 선은 왼쪽에서 들어오고 2차 선은 오른쪽으로 나간다. 중성선은 붙는 단자 사이만 잇는다
  const far = [0, 1, 2, 3].map((node) => (front && node < N ? ENDS[1][node] : -Infinity));
  const near = [0, 1, 2, 3].map((node) => (!front && node < N ? ENDS[0][node] : Infinity));
  X.forEach((x, i) => {
    ends(kind, i)?.forEach((node, side) => {
      const tx = x + (side === 0 ? -0.36 : 0.36);
      const high = front && node < N ? OVER : BUS_Y[s][node];
      const up: P3 = [tx, high, zs * Z];
      const over: P3 = [tx, high, zs * BUS_Z[s][node]];
      const at: P3 = [tx, BUS_Y[s][node], zs * BUS_Z[s][node]];
      segs.push({ node, a: [tx, TOP, zs * Z], b: up }, { node, a: up, b: over });
      if (high !== at[1]) segs.push({ node, a: over, b: at });
      far[node] = Math.max(far[node], tx);
      near[node] = Math.min(near[node], tx);
      dots.push({ node, at });
    });
  });
  for (let node = 0; node < 4; node++) {
    if (!segs.some((g) => g.node === node)) continue;
    const [y, z] = [BUS_Y[s][node], zs * BUS_Z[s][node]];
    segs.push({ node, a: [near[node], y, z], b: [far[node], y, z] });
  }
  return { segs, dots };
}
