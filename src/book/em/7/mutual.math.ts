/** 두 코일의 결합. 코일은 둥근 고리를 겹쳐 놓은 것으로 보고, 노이만의 공식을 고리 조각끼리 더해 M 을 낸다. 길이의 눈금 1 은 5 cm */
export type P3 = [number, number, number];
export interface Coil { radius: number; len: number; turns: number }
/** 큰 코일 1 은 원점에, 작은 코일 2 는 x 축 위를 옮겨 다닌다 */
export const C1: Coil = { radius: 1, len: 0.8, turns: 5 };
export const C2: Coil = { radius: 0.8, len: 0.5, turns: 5 };
/** 도선의 반지름 */
export const WIRE = 0.035;
const UNIT = 0.05;
const MU0 = 4e-7 * Math.PI;

/** 코일의 고리들. 가운데가 (d,0,0) 이고 축이 x 에서 y 쪽으로 deg 만큼 기울었다. 고리마다 n 토막 */
export function rings(c: Coil, d = 0, deg = 0, n = 48): P3[][] {
  const th = (deg * Math.PI) / 180;
  const [cos, sin] = [Math.cos(th), Math.sin(th)];
  return Array.from({ length: c.turns }, (_, k) => {
    const x = -c.len / 2 + (c.len * (k + 0.5)) / c.turns;
    return Array.from({ length: n + 1 }, (_, i): P3 => {
      const f = (i * 2 * Math.PI) / n;
      // 축이 +x 일 때 +x 로 자계를 만드는 감김: y 에서 z 로 돈다
      const [y, z] = [c.radius * Math.cos(f), c.radius * Math.sin(f)];
      return [d + x * cos - y * sin, x * sin + y * cos, z];
    });
  });
}

/** 노이만의 공식: M = μ0/4π ∮∮ dl1·dl2 / r [H] */
export function neumann(a: readonly P3[], b: readonly P3[]): number {
  let sum = 0;
  for (let i = 1; i < a.length; i++) {
    const [p, q] = [a[i - 1], a[i]];
    for (let j = 1; j < b.length; j++) {
      const [s, t] = [b[j - 1], b[j]];
      const dot = (q[0] - p[0]) * (t[0] - s[0]) + (q[1] - p[1]) * (t[1] - s[1]) + (q[2] - p[2]) * (t[2] - s[2]);
      sum += dot / Math.hypot((p[0] + q[0] - s[0] - t[0]) / 2, (p[1] + q[1] - s[1] - t[1]) / 2, (p[2] + q[2] - s[2] - t[2]) / 2);
    }
  }
  return (MU0 / (4 * Math.PI)) * sum * UNIT;
}

/** 코일 1개의 자기인덕턴스 [H]. 다른 고리끼리는 노이만의 공식, 제 고리는 가는 둥근 고리의 식 μ0 a (ln(8a/r) − 7/4) */
export function selfL(c: Coil): number {
  const r = rings(c);
  let sum = 0;
  for (let i = 0; i < r.length; i++) {
    sum += MU0 * c.radius * UNIT * (Math.log((8 * c.radius) / WIRE) - 1.75);
    for (let j = 0; j < i; j++) sum += 2 * neumann(r[i], r[j]);
  }
  return sum;
}

/** 코일 2 를 d 만큼 옮기고 deg 만큼 돌렸을 때의 상호인덕턴스 [H]. 0° 에서 + */
export function mutualM(d: number, deg: number): number {
  const [a, b] = [rings(C1), rings(C2, d, deg)];
  return a.reduce((s, p) => s + b.reduce((t, q) => t + neumann(p, q), 0), 0);
}
export const L1 = selfL(C1);
export const L2 = selfL(C2);
/** 부호를 살린 결합계수 M/√(L1 L2) */
export const coupling = (d: number, deg: number) => mutualM(d, deg) / Math.sqrt(L1 * L2);

/** 직렬: 가동(+1)은 더하고 차동(−1)은 뺀다 */
export const series = (l1: number, l2: number, m: number, sign: 1 | -1) => l1 + l2 + sign * 2 * m;
/** 병렬 */
export const parallel = (l1: number, l2: number, m: number, sign: 1 | -1) => (l1 * l2 - m * m) / (l1 + l2 - sign * 2 * m);
export const mutualOf = (l1: number, l2: number, k: number) => k * Math.sqrt(l1 * l2);
/**
 * 직렬로 1 A 를 흘릴 때 코일마다의 값 [mWb].
 * own 은 그 코일의 제 전류가 만드는 자속의 쪽을 + 로 센 쇄교자속, screen 은 그림의 오른쪽을 + 로 센 것(차동이면 코일 2 의 제 쪽은 왼쪽)
 */
export function linkages(l1: number, l2: number, m: number, sign: 1 | -1) {
  const own = [l1 + sign * m, l2 + sign * m] as const;
  return { own, screen: [own[0], sign * own[1]] as const };
}
/** 직렬 그림의 두 코일 [mH] */
export const PAIR = { l1: 16, l2: 25 };
