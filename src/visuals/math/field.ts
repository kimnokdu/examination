export interface Charge { q: number; x: number; y: number }
export interface Point { x: number; y: number }
export interface TraceOptions {
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  step?: number; maxSteps?: number; stopRadius?: number;
}

export function fieldAt(charges: readonly Charge[], x: number, y: number) {
  let ex = 0;
  let ey = 0;
  for (const c of charges) {
    const dx = x - c.x;
    const dy = y - c.y;
    const r2 = dx * dx + dy * dy;
    if (r2 < 1e-12) continue;
    const r3 = r2 * Math.sqrt(r2);
    ex += (c.q * dx) / r3;
    ey += (c.q * dy) / r3;
  }
  return { ex, ey };
}

export function traceFieldLine(charges: readonly Charge[], start: Point, opts: TraceOptions, direction: 1 | -1 = 1): Point[] {
  const { bounds, step = 0.02, maxSteps = 2000, stopRadius = 0.08 } = opts;
  const dir = (px: number, py: number) => {
    const { ex, ey } = fieldAt(charges, px, py);
    const m = Math.hypot(ex, ey);
    return m < 1e-12 ? null : { dx: (direction * ex) / m, dy: (direction * ey) / m };
  };
  const pts: Point[] = [{ ...start }];
  let { x, y } = start;
  let last: { dx: number; dy: number } | undefined;
  for (let i = 0; i < maxSteps; i++) {
    const d1 = dir(x, y);
    if (!d1) break;
    const d2 = dir(x + (d1.dx * step) / 2, y + (d1.dy * step) / 2);
    if (!d2) break;
    if (last && last.dx * d2.dx + last.dy * d2.dy < 0) break; // 전계가 0 인 점을 지나쳤다. 더 가면 엉뚱한 쪽으로 꺾인다
    last = d2;
    x += d2.dx * step;
    y += d2.dy * step;
    pts.push({ x, y });
    if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) break;
    if (charges.some((c) => Math.sign(c.q) === -direction && Math.hypot(x - c.x, y - c.y) < stopRadius)) break;
  }
  return pts;
}

export function seedPoints(c: Charge, n: number, r = 0.1): Point[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) };
  });
}
