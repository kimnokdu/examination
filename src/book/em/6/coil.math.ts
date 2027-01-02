/** 철심에 감은 코일의 길. 길을 따라 흐르는 전류가 축의 sense 쪽으로 자속을 만든다(오른나사) */
export type Axis = 'x' | 'y';
export type Point = [number, number, number];

export function coilPath(o: { axis: Axis; sense: 1 | -1; center: Point; len: number; r: number; turns: number }): Point[] {
  const { axis, sense, center, len, r, turns } = o;
  const n = Math.round(turns * 32);
  return Array.from({ length: n + 1 }, (_, i): Point => {
    const a = (i / 32) * 2 * Math.PI * sense;
    const along = -len / 2 + (len * i) / n;
    // 축이 x 이면 (y, z), 축이 y 이면 (z, x) 평면에서 돈다. 둘 다 오른손 순서다
    const [u, v] = [r * Math.cos(a), r * Math.sin(a)];
    const [x, y, z] = center;
    return axis === 'x' ? [x + along, y + u, z + v] : [x + v, y + along, z + u];
  });
}

/** 길의 자기모멘트 ½∮ r×dr. 감긴 전류가 만드는 자속의 방향이다 */
export function moment(path: readonly Point[], center: Point): Point {
  const m: Point = [0, 0, 0];
  for (let i = 0; i + 1 < path.length; i++) {
    const a = path[i].map((v, k) => v - center[k]);
    const b = path[i + 1].map((v, k) => v - center[k]);
    m[0] += (a[1] * b[2] - a[2] * b[1]) / 2;
    m[1] += (a[2] * b[0] - a[0] * b[2]) / 2;
    m[2] += (a[0] * b[1] - a[1] * b[0]) / 2;
  }
  return m;
}
