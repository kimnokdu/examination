/** 단상 10 kVA, 2000/200 V 변압기의 시험에서 계기가 읽는 값. 여자전류와 임피던스는 전압·전류에 비례한다고 본다 */
export const RATED = { va: 10000, v1: 2000, v2: 200, i1: 5 };
/** 직류로 잰 권선저항 [Ω] */
export const R1 = 2.8;
export const R2 = 0.028;

/** 무부하시험: 저압 쪽에 정격전압의 k 배를 걸고 고압 쪽은 연다 */
export const openTest = (k: number) => ({ v: RATED.v2 * k, i: 1 * k, w: 100 * k * k });
/** 단락시험: 저압 쪽을 단락하고 고압 쪽에 정격전류의 k 배가 흐르게 건다 */
export const shortTest = (k: number) => ({ v: 80 * k, i: RATED.i1 * k, w: 150 * k * k });

/** 무부하시험 값에서 여자 어드미턴스(저압 쪽) */
export function exciting({ v, i, w }: { v: number; i: number; w: number }) {
  const y = i / v;
  const g = w / v ** 2;
  return { y, g, b: Math.sqrt(y * y - g * g) };
}
/** 단락시험 값에서 1차로 환산한 합성 임피던스와 %강하 */
export function series({ v, i, w }: { v: number; i: number; w: number }) {
  const z = v / i;
  const r = w / i ** 2;
  const x = Math.sqrt(z * z - r * r);
  const pct = (ohm: number) => ((RATED.i1 * ohm) / RATED.v1) * 100;
  return { z, r, x, pZ: pct(z), p: pct(r), q: pct(x) };
}
