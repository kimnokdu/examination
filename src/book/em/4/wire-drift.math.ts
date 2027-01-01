/**
 * 굵기가 다른 도선 속의 전자. 전자는 부피마다 고르게 퍼져 있고, 어느 단면이나 1초에 지나는 수가 같다.
 * 그래서 전자의 자리를 '왼쪽 끝부터의 부피'로 적고 그 부피를 일정한 빠르기로 옮긴다. 그림과 시험이 같은 셈을 본다.
 */

/** 도선의 반 길이, 넓은 곳의 반지름, 가는 곳의 끝과 비탈의 끝(그림 눈금) */
export const [HALF, WIDE, NECK, SLOPE] = [3, 0.55, 1, 1.25];
/** 넓은 곳의 단면적(mm²), 전류(A), 구리의 자유전자 수(m⁻³, 대략), 기본전하(C) */
export const [AREA, CURRENT, DENSITY, E_CHARGE] = [2, 2, 8.5e28, 1.602e-19];
/** 전자 하나가 맡는 부피, 같은 무늬가 되풀이되는 수, 넓은 곳에서 그려 보이는 빠르기(눈금/s) */
export const [SHARE, PATTERN, SPEED] = [0.02, 26, 0.3];
/** 그림의 부피 흐름(전류의 몫). 가는 곳의 굵기와 상관없다 */
export const FLUX = Math.PI * WIDE * WIDE * SPEED;
/** 시계 한 바퀴(초). 이 동안 전자가 무늬 5개만큼 옮겨 가 이어 붙는다 */
export const PERIOD = (PATTERN * SHARE * 5) / FLUX;

/** x 에서의 반지름. k 는 가는 곳의 지름 ÷ 넓은 곳의 지름 */
export function radius(x: number, k: number): number {
  const u = Math.min(1, Math.max(0, (Math.abs(x) - NECK) / (SLOPE - NECK)));
  return WIDE * (k + (1 - k) * u * u * (3 - 2 * u));
}
export const area = (x: number, k: number) => Math.PI * radius(x, k) ** 2;

const N = 600;
/** 왼쪽 끝부터 x 까지의 부피 표 */
export function volumes(k: number): number[] {
  const dx = (2 * HALF) / N;
  const out = [0];
  for (let i = 0; i < N; i++) out.push(out[i] + area(-HALF + (i + 0.5) * dx, k) * dx);
  return out;
}
/** 부피 w 인 곳의 x */
export function xAt(table: readonly number[], w: number): number {
  let [lo, hi] = [0, table.length - 1];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (table[m] <= w) lo = m; else hi = m; }
  const f = (w - table[lo]) / (table[hi] - table[lo]);
  return -HALF + ((lo + f) / N) * 2 * HALF;
}
/** 그리는 전자의 수. 가늘게 하면 그만큼 줄어든다 */
export const count = (table: readonly number[]) => PATTERN * Math.round(table[table.length - 1] / SHARE / PATTERN);
/** 시각 t 에서 i 번째 전자의 자리. 전자는 전류(+x)와 반대로 간다 */
export function electron(table: readonly number[], k: number, i: number, t: number): [number, number, number] {
  const total = count(table) * SHARE;
  const w = ((((i * SHARE - FLUX * t) % total) + total) % total) * (table[table.length - 1] / total);
  const x = xAt(table, w);
  const j = i % PATTERN;
  const r = radius(x, k) * 0.86 * Math.sqrt((j + 0.5) / PATTERN);
  return [x, r * Math.cos(j * 2.39996), r * Math.sin(j * 2.39996)];
}

/** 넓은 곳의 몇 배인가: 전류밀도와 드리프트 속도가 같은 배수다 */
export const times = (k: number) => 1 / (k * k);
/** 전류밀도(A/mm²) */
export const density = (k: number) => (CURRENT / AREA) * times(k);
/** 드리프트 속도(mm/s) */
export const drift = (k: number) => ((density(k) * 1e6) / (DENSITY * E_CHARGE)) * 1e3;
