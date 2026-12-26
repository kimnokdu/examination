/** 1-2: 보기로 만든 한 해의 유량. 6월 1일부터 이듬해 5월 31일까지의 365일 [m³/s] */
export const DAYS = 365;

const hump = (d: number, at: number, width: number, high: number) => high * Math.exp(-(((d - at) / width) ** 2));

/** d 는 6월 1일을 0 으로 센 날. 여름의 큰물 몇 번과 봄비, 겨울의 갈수 */
export function flowOn(d: number): number {
  const base = 14 + 7 * Math.cos((2 * Math.PI * (d - 80)) / DAYS);
  return base + hump(d, 28, 7, 58) + hump(d, 50, 5, 84) + hump(d, 68, 8, 45) + hump(d, 98, 9, 66) + hump(d, 45, 45, 26) + hump(d, 318, 16, 14) + 1.6 * Math.sin(d / 5.3) * Math.sin(d / 17);
}
export const HYDROGRAPH: readonly number[] = Array.from({ length: DAYS }, (_, d) => flowOn(d));
/** 유황곡선: 큰 것부터 늘어놓은 값 */
export const DURATION: readonly number[] = [...HYDROGRAPH].sort((a, b) => b - a);
/** 1년 중 n일은 이보다 내려가지 않는 유량 */
export const durationFlow = (n: number): number => DURATION[n - 1];
export const NAMED = [
  { days: 95, name: '풍수량' }, { days: 185, name: '평수량' }, { days: 275, name: '저수량' }, { days: 355, name: '갈수량' },
] as const;

export const MEAN = HYDROGRAPH.reduce((s, q) => s + q, 0) / DAYS;
/** 적산유량 [백만 m³]: MASS[n] 은 n일 동안 흘러온 물 */
export const MASS: readonly number[] = HYDROGRAPH.reduce<number[]>((v, q) => [...v, v[v.length - 1] + (q * 86400) / 1e6], [0]);

/** 늘 q 씩 쓰려면 있어야 하는 저수 용량 [백만 m³]: 쓰는 양이 들어오는 양을 가장 많이 앞서는 구간. 해가 되풀이된다고 본다 */
export function storage(q: number): { size: number; from: number; to: number } {
  const use = (q * 86400) / 1e6;
  let best = { size: 0, from: 0, to: 0 };
  let [from, over] = [0, 0];
  for (let d = 0; d < 2 * DAYS; d++) {
    if (over <= 0) { from = d; over = 0; }
    over += use - (HYDROGRAPH[d % DAYS] * 86400) / 1e6;
    if (over > best.size) best = { size: over, from, to: d + 1 };
  }
  return best;
}
/** 여러 해를 이어 붙인 적산유량 */
export const massAt = (n: number): number => Math.floor(n / DAYS) * MASS[DAYS] + MASS[n % DAYS];
