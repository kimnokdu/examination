/** 전류가 만드는 자계. 좌표는 화면의 (x 오른쪽, y 위, z 앞), 길이는 m, 전류는 A, 자계는 AT/m */
import { cross, type Vec } from '../1/vec-product.math';

export type { Vec };
export { cross };
export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const times = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
export const size = (a: Vec) => Math.hypot(...a);

/** 비오·사바르의 법칙: 자리 s 에 놓인 전류 I 의 조각 dl 이 p 에 만드는 자계 */
export function piece(I: number, dl: Vec, s: Vec, p: Vec): Vec {
  const r = sub(p, s);
  return times(cross(dl, r), I / (4 * Math.PI * size(r) ** 3));
}
/** 점들을 잇는 전류 길 전체의 자계. 조각의 가운데에서 더한다 */
export function pathField(I: number, points: readonly Vec[], p: Vec): Vec {
  let sum: Vec = [0, 0, 0];
  for (let i = 1; i < points.length; i++) sum = add(sum, piece(I, sub(points[i], points[i - 1]), times(add(points[i], points[i - 1]), 0.5), p));
  return sum;
}
/** 축이 y 인 고리. 전류는 위(+y)에서 볼 때 시계 반대쪽으로 돈다. 처음 점과 끝 점이 같다 */
export const loopPath = (a: number, n = 72): Vec[] => Array.from({ length: n + 1 }, (_, i) => { const f = (i * 2 * Math.PI) / n; return [a * Math.cos(f), 0, -a * Math.sin(f)]; });

/** y 축을 따라 위로 흐르는 끝없이 긴 전류의 자계. 방향은 벡터곱, 크기는 I/2πr */
export function wireField(I: number, [x, , z]: Vec): Vec {
  const r2 = x * x + z * z;
  return times(cross([0, 1, 0], [x, 0, z]), I / (2 * Math.PI * r2));
}
/** 유한한 직선: 점에서 내린 수선에서 왼쪽 끝과 오른쪽 끝을 본 각 b1, b2(라디안) */
export const finite = (I: number, a: number, b1: number, b2: number) => (I / (4 * Math.PI * a)) * (Math.sin(b1) + Math.sin(b2));
/** 원형 전류의 축 위, 중심에서 x 떨어진 점 */
export const onAxis = (I: number, a: number, x: number, N = 1) => (N * I * a * a) / (2 * (a * a + x * x) ** 1.5);
/** 중심에서 변까지가 h 인 정 n 각형의 중심 */
export const polygon = (I: number, h: number, n: number) => n * finite(I, h, Math.PI / n, Math.PI / n);
/** 고리를 자른 두 자리의 조각이 축 위의 점 x 에 만드는 자계. 위는 화면 앞으로, 아래는 화면 뒤로 흐른다. 비오·사바르의 비례 그대로다 */
export const pair = (x: number): [Vec, Vec] => ([1, -1] as const).map((k) => {
  const r: Vec = [x, -k, 0];
  return cross([0, 0, k], r).map((v) => v / size(r) ** 3) as Vec;
}) as [Vec, Vec];

/** 끝없이 긴 도선을 100 으로 한 자계. 점의 맞은편에서 왼쪽·오른쪽으로 뻗은 길이는 거리의 l1·l2 배 */
export const share = (l1: number, l2: number) => 50 * (Math.sin(Math.atan(l1)) + Math.sin(Math.atan(l2)));
/** 화면에 적는 값. 몫을 소수 한 자리로 적고 합은 적은 두 몫을 더해, 보이는 수끼리 늘 맞는다 */
export function shares(l1: number, l2: number) {
  const [l, r] = [Math.round(10 * share(l1, 0)), Math.round(10 * share(0, l2))];
  return { left: (l / 10).toFixed(1), right: (r / 10).toFixed(1), all: ((l + r) / 10).toFixed(1) };
}
