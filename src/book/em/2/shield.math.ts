/**
 * 속이 빈 도체 공(안 반지름 A, 바깥 반지름 B) 둘레의 전계. 전하는 x 축 위에 하나다. 길이의 단위는 그림의 단위이고 상수 9×10⁹ 는 뺐다.
 * 공이라서 영상전하로 정확한 값이 나온다. 그림은 x 축을 품은 평면의 단면이며, 평면 안에서 (x, h) 로 적는다(h 는 축에서 잰 거리).
 */
export const A = 1.05;
export const B = 1.32;
/** 밖에 둔 전하의 x */
export const OUT = 2.5;
/** 전하를 나타낸 공의 반지름 */
export const BALL = 0.17;

export interface Point { q: number; x: number }
export interface Setup {
  /** 전하가 빈 곳 안에 있는가, 밖에 있는가 */
  where: 'in' | 'out';
  grounded: boolean;
  /** 안에 있을 때의 x(−0.7 ~ 0.7) */
  off: number;
}

/** 빈 곳의 전계를 만드는 점전하들(안에 전하가 있을 때만) */
export function cavityCharges({ where, off }: Setup): Point[] {
  if (where !== 'in') return [];
  // 가운데에 있으면 영상전하는 무한히 멀어 전계에 보태는 것이 없다
  return Math.abs(off) < 1e-6 ? [{ q: 1, x: off }] : [{ q: 1, x: off }, { q: -A / Math.abs(off), x: (A * A) / off }];
}
/** 껍질 바깥의 전계를 만드는 점전하들 */
export function outerCharges({ where, grounded }: Setup): Point[] {
  if (where === 'in') return grounded ? [] : [{ q: 1, x: 0 }];
  const list = [{ q: 1, x: OUT }, { q: -B / OUT, x: (B * B) / OUT }];
  return grounded ? list : [...list, { q: B / OUT, x: 0 }];
}
/** (x, h) 의 전계 [축 방향, 축에서 멀어지는 방향]. 도체 속은 0 */
export function field(s: Setup, x: number, h: number): [number, number] {
  const r = Math.hypot(x, h);
  if (r > A && r < B) return [0, 0];
  let ex = 0, eh = 0;
  for (const c of r <= A ? cavityCharges(s) : outerCharges(s)) {
    const d = Math.hypot(x - c.x, h);
    ex += (c.q * (x - c.x)) / d ** 3;
    eh += (c.q * h) / d ** 3;
  }
  return [ex, eh];
}
/** 반지름 r 인 구면에서 바깥을 향하는 성분. th 는 +x 축에서 잰 각 */
export function radial(s: Setup, r: number, th: number): number {
  const [c, sn] = [Math.cos(th), Math.sin(th)];
  const [ex, eh] = field(s, r * c, r * sn);
  return ex * c + eh * sn;
}

export type Spot = [number, number];
export type End = 'inner' | 'outer' | 'far' | 'charge';
export interface Line { pts: Spot[]; from: End; to: End }

/** 전계를 따라간다. 껍질에 닿거나, 전하에 닿거나, 그림 밖으로 나가면 멈춘다 */
function follow(s: Setup, start: Spot, back: boolean): { pts: Spot[]; end: End } {
  const inCavity = Math.hypot(...start) < A;
  const list = inCavity ? cavityCharges(s) : outerCharges(s);
  const real = s.where === 'in' ? s.off : OUT;
  const pts: Spot[] = [start];
  let [x, h] = start;
  const step = (back ? -1 : 1) * 0.025;
  for (let i = 0; i < 700; i++) {
    const dir = (px: number, ph: number): Spot => {
      let ex = 0, eh = 0;
      for (const c of list) { const d = Math.hypot(px - c.x, ph); ex += (c.q * (px - c.x)) / d ** 3; eh += (c.q * ph) / d ** 3; }
      const e = Math.hypot(ex, eh) || 1;
      return [ex / e, eh / e];
    };
    const [a, b] = dir(x, h);
    const [c, d] = dir(x + (a * step) / 2, h + (b * step) / 2);
    x += c * step; h += d * step;
    const r = Math.hypot(x, h);
    if (inCavity ? r >= A : r <= B) {
      const R = inCavity ? A : B;
      pts.push([(x * R) / r, (h * R) / r]);
      return { pts, end: inCavity ? 'inner' : 'outer' };
    }
    pts.push([x, h]);
    if ((inCavity || s.where === 'out') && Math.hypot(x - real, h) < BALL && back) return { pts, end: 'charge' };
    if (r > 3.3) return { pts, end: 'far' };
  }
  return { pts, end: 'far' };
}

/** 점전하에서 나가는 선의 수(공 전체에 고르게 n 고리). 한 단면에는 고리마다 양쪽에 하나씩 보인다 */
export const RINGS = 12;
export const ringAngle = (i: number) => Math.acos(1 - (2 * i + 1) / RINGS);

/** 음·양의 겉면 전하가 있는 쪽을 따라 같은 전속마다 n 개의 각을 고른다 */
function shares(s: Setup, sign: 1 | -1, n: number): number[] {
  const m = 600;
  const acc = [0];
  for (let i = 0; i < m; i++) {
    const th = ((i + 0.5) / m) * Math.PI;
    acc.push(acc[i] + Math.max(0, sign * radial(s, B + 1e-6, th)) * Math.sin(th));
  }
  const total = acc[m];
  let k = 0;
  return Array.from({ length: n }, (_, i) => {
    const want = (total * (i + 0.5)) / n;
    while (acc[k + 1] < want) k++;
    return ((k + (want - acc[k]) / (acc[k + 1] - acc[k])) / m) * Math.PI;
  });
}

/** 단면의 위쪽 절반(h ≥ 0)에 그릴 전기력선. 모두 + 에서 − 로 가는 차례로 적는다. 아래쪽은 축에 대칭이다 */
export function lines(s: Setup): Line[] {
  const out: Line[] = [];
  const x0 = s.where === 'in' ? s.off : OUT;
  for (let i = 0; i < RINGS; i++) {
    const a = ringAngle(i);
    const t = follow(s, [x0 + BALL * Math.cos(a), BALL * Math.sin(a)], false);
    out.push({ pts: t.pts, from: 'charge', to: t.end });
  }
  if (s.where === 'in') {
    if (!s.grounded) for (let i = 0; i < RINGS; i++) {
      const a = ringAngle(i);
      const t = follow(s, [(B + 1e-3) * Math.cos(a), (B + 1e-3) * Math.sin(a)], false);
      out.push({ pts: t.pts, from: 'outer', to: t.end });
    }
  } else if (!s.grounded) {
    // 띄운 껍질은 알짜 전하가 0 이라 들어온 만큼 나간다
    const n = out.filter((l) => l.to === 'outer').length;
    for (const a of shares(s, 1, n)) {
      const t = follow(s, [(B + 1e-3) * Math.cos(a), (B + 1e-3) * Math.sin(a)], false);
      out.push({ pts: t.pts, from: 'outer', to: t.end });
    }
  }
  return out;
}
