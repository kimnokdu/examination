/**
 * 2차원 정전계의 그물. 좌표 (u, v) 가운데 u 가 같은 선과 v 가 같은 선은 어디서나 직각으로 만나고,
 * u 와 v 의 간격을 같게 나누면 칸이 네모가 된다(켤레함수). 그림과 시험이 같은 셈을 본다.
 */
export type Layout = 'line' | 'pair' | 'corner';
export type P2 = [x: number, y: number];

/** 선전하 하나의 안쪽 도체 반지름. 바깥 도체는 ln(b/a) = LOG */
export const R0 = 0.2;
export const LOG = (3 * Math.PI) / 4;
/** 두 선전하의 자리 ±C 와, 도선 겉면이 되는 u */
export const C = 1;
export const WIRE = (3 * Math.PI) / 4;

/**
 * (u, v) 가 놓이는 자리.
 * line: u = ln(r/a), v = 각. pair: u = ln(r₋/r₊), v 는 두 점을 보는 각. corner: u = 2xy, v = x² − y².
 */
export function spot(layout: Layout, u: number, v: number): P2 {
  if (layout === 'line') return [R0 * Math.exp(u) * Math.cos(v), R0 * Math.exp(u) * Math.sin(v)];
  if (layout === 'pair') {
    const k = C / (Math.cosh(u) - Math.cos(v));
    return [k * Math.sinh(u), -k * Math.sin(v)];
  }
  const m = Math.hypot(u, v);
  return [Math.sqrt((m + v) / 2), Math.sqrt(Math.max(0, m - v) / 2)];
}

/** 맞바꾼 모서리의 두 전극 x² − y² 의 값. 세 가지 간격의 배수라야 전극 옆의 칸도 네모다 */
export const ELECTRODES = [-4, 8] as const;

/** 선의 수를 고르는 세 단계에서의 칸 간격 */
export const stepOf = (layout: Layout, fine: number) => (layout === 'corner' ? [4, 2, 1][fine] : Math.PI / [4, 8, 16][fine]);

const many = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
const run = (from: number, to: number, f: (t: number) => P2, n = 160) => Array.from({ length: n + 1 }, (_, i) => f(from + ((to - from) * i) / n));

/** u 가 같은 선들(a)과 v 가 같은 선들(b) */
export function net(layout: Layout, fine: number): { a: P2[][]; b: P2[][] } {
  const d = stepOf(layout, fine);
  if (layout === 'line') {
    return {
      a: many(0, LOG, d).map((u) => run(0, 2 * Math.PI, (v) => spot(layout, u, v))),
      b: many(0, 2 * Math.PI - d, d).map((v) => run(0, LOG, (u) => spot(layout, u, v), 2)),
    };
  }
  if (layout === 'pair') {
    // u = 0 은 끝없이 뻗는 곧은 선이라 v = 0 을 비켜 간다
    const a = many(-WIRE, WIRE, d).map((u) => run(Math.abs(u) < 1e-9 ? 0.05 : 0, Math.abs(u) < 1e-9 ? 2 * Math.PI - 0.05 : 2 * Math.PI, (v) => spot(layout, u, v), 240));
    const b = many(-Math.PI + d, Math.PI, d).flatMap((v) => (Math.abs(v) < 1e-9
      ? [run(-WIRE, -0.05, (u) => spot(layout, u, 0)), run(0.05, WIRE, (u) => spot(layout, u, 0))]
      : [run(-WIRE, WIRE, (u) => spot(layout, u, v))]));
    return { a, b };
  }
  return {
    a: many(d, 24, d).map((u) => run(-9, 16, (v) => spot(layout, u, v), 250)),
    b: many(-8, 16, d).map((v) => run(0, 24, (u) => spot(layout, u, v), 250)),
  };
}

/** 화살촉을 놓을 자리와 전기력선의 방향. swap 은 두 무리의 역할을 맞바꾼 것 */
export function arrows(layout: Layout, fine: number, swap: boolean): { at: P2; to: P2 }[] {
  const d = stepOf(layout, fine);
  const at = (u: number, v: number, du: number, dv: number) => ({ at: spot(layout, u, v), to: spot(layout, u + du, v + dv) });
  const e = 1e-4;
  if (layout === 'line') {
    // 원래: 바깥으로. 맞바꿈: 전위는 |각| 이라 왼쪽 판에서 오른쪽 판으로 돈다
    if (!swap) return many(0, 2 * Math.PI - d, d).map((v) => at(LOG * 0.6, v, e, 0));
    return many(d, LOG - d / 2, d).flatMap((u) => [at(u, Math.PI / 2, 0, -e), at(u, -Math.PI / 2, 0, e)]);
  }
  if (layout === 'pair') {
    // 원래: +선(u 큰 쪽)에서 −선으로. 맞바꿈: 전위는 |v| 라 가운데 띠에서 바깥으로
    if (!swap) return many(-Math.PI + d, Math.PI, d).map((v) => at(Math.abs(v) < 1e-9 ? 0.9 : 0.35, v, -e, 0));
    return many(-WIRE + d, WIRE - d, d).flatMap((u) => (Math.abs(u) < 1e-9 ? [] : [at(u, Math.PI / 2, 0, -e), at(u, -Math.PI / 2, 0, e)]));
  }
  // 원래: 안쪽에서 벽(2xy = 0)으로. 맞바꿈: x² − y² 이 낮아지는 쪽
  if (!swap) return many(-4, 8, 4).map((v) => at(4, v, -e, 0));
  return many(4, 12, 4).map((u) => at(u, 2, 0, -e));
}
