/** 포화하는 철심의 B-H 곡선(프뢰리히 꼴의 모형). 값은 재료마다 다르다 */
export const MU0 = 4e-7 * Math.PI;
export const BH = { Bs: 1.8, H0: 200 };

/** B [T] 를 만드는 데 드는 철 속의 자계 [AT/m] */
export const coreH = (B: number) => (BH.H0 * (B / BH.Bs)) / (1 - B / BH.Bs);
/** 투자율이 일정한 철의 곧은 선. 1.6 T에서 위의 곡선과 만난다(비투자율 약 800) */
export const linearH = (B: number) => 1000 * B;
/** 에너지 밀도 ∫0..B H dB [J/m³] */
export function coreEnergy(B: number) {
  const x = B / BH.Bs;
  return BH.H0 * BH.Bs * (-Math.log(1 - x) - x);
}
