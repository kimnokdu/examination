/** 네 가지 물의 흐름 v(x, y). 점이 t 초 뒤에 가는 곳을 식으로 풀어 둔다 */
export type Flow = 'source' | 'spin' | 'shear' | 'vortex';
export const K = { source: 0.15, spin: 0.6, shear: 0.6, vortex: 0.3 };

export function velocity(flow: Flow, x: number, y: number): [number, number] {
  const k = K[flow];
  if (flow === 'source') return [k * x, k * y];
  if (flow === 'spin') return [-k * y, k * x];
  if (flow === 'shear') return [k * y, 0];
  const r2 = x * x + y * y;
  return [(-k * y) / r2, (k * x) / r2];
}
export function move(flow: Flow, x: number, y: number, t: number): [number, number] {
  const k = K[flow];
  if (flow === 'source') return [x * Math.exp(k * t), y * Math.exp(k * t)];
  if (flow === 'shear') return [x + k * y * t, y];
  const a = flow === 'spin' ? k * t : (k / (x * x + y * y)) * t;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
}
/** 발산과 회전(z 성분). 소용돌이의 것은 중심을 뺀 곳의 값이다 */
export const divergence = (flow: Flow) => (flow === 'source' ? 2 * K.source : 0);
export const curl = (flow: Flow) => (flow === 'spin' ? 2 * K.spin : flow === 'shear' ? -K.shear : 0);
/** 물에 띄운 작은 바람개비가 t 초 동안 도는 각(라디안). 회전의 절반이 도는 빠르기다 */
export const wheel = (flow: Flow, t: number) => (curl(flow) / 2) * t;

/** 한가운데가 (cx, cy), 한 변이 2h 인 정사각형의 둘레 점들. 물감처럼 흘려보낸다 */
export function square(cx: number, cy: number, h: number, n = 8): [number, number][] {
  const corner: [number, number][] = [[-h, -h], [h, -h], [h, h], [-h, h]];
  return corner.flatMap(([ax, ay], i) => {
    const [bx, by] = corner[(i + 1) % 4];
    return Array.from({ length: n }, (_, j): [number, number] => [cx + ax + ((bx - ax) * j) / n, cy + ay + ((by - ay) * j) / n]);
  });
}
