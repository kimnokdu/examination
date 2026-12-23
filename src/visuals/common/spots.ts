export type Spot = [x: number, y: number, anchor: 'start' | 'middle' | 'end'];
export type Segment = [x1: number, y1: number, x2: number, y2: number];

/** 선분에서 상자 안에 있는 부분. 상자를 지나지 않으면 undefined */
export function inside([x0, y0, x1, y1]: [number, number, number, number], [ax, ay, bx, by]: Segment): Segment | undefined {
  let [lo, hi] = [0, 1];
  for (const [p, q] of [[ax - bx, ax - x0], [bx - ax, x1 - ax], [ay - by, ay - y0], [by - ay, y1 - ay]]) {
    if (p === 0) { if (q < 0) return undefined; } else if (p < 0) lo = Math.max(lo, q / p); else hi = Math.min(hi, q / p);
  }
  return lo < hi ? [ax + lo * (bx - ax), ay + lo * (by - ay), ax + hi * (bx - ax), ay + hi * (by - ay)] : undefined;
}

/** 선분이 상자를 지나는가 */
export const crosses = (box: [number, number, number, number], s: Segment) => inside(box, s) !== undefined;

/** 앞서 놓은 13px 이하 글자·막아 둔 상자(blocked)·선분(여유 2px)에 걸리지 않는 첫 후보 자리. 없으면 undefined. w: 글자 폭, drop: 기준선 아래 높이 */
export function spotPicker(segments: Segment[], blocked: [number, number, number, number][] = []) {
  const used = [...blocked];
  return (w: number, spots: Spot[], drop = 2.4): Spot | undefined => {
    for (const spot of spots) {
      const [x, y, anchor] = spot;
      const left = x - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0);
      const box: (typeof used)[number] = [left, y - 10.2, left + w, y + drop];
      const clear = used.every((u) => box[0] >= u[2] || box[2] <= u[0] || box[1] >= u[3] || box[3] <= u[1]);
      if (!clear || segments.some((s) => crosses([box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 2], s))) continue;
      used.push(box);
      return spot;
    }
    return undefined;
  };
}
