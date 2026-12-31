/** TN-C 에서 PEN 이 끊어진 뒤의 회로. 부하(22 Ω)를 거친 선도체의 전압이 외함으로 올라온다 */
export const U0 = 220;
export const R_LOAD = 22;
/** 전원측 접지저항[Ω] */
export const R_SOURCE = 10;
/** 끊어지지 않은 PEN 의 저항[Ω] */
export const R_PEN = 0.2;

/** again: 끊어진 곳 뒤(설비 쪽)의 PEN 을 다시 접지한 저항[Ω]. 0 은 접지하지 않음 */
export function penCircuit(broken: boolean, again: number) {
  if (!broken) {
    const current = U0 / (R_LOAD + R_PEN);
    return { current, touch: current * R_PEN, load: current * R_LOAD };
  }
  if (again === 0) return { current: 0, touch: U0, load: 0 };
  const current = U0 / (R_LOAD + again + R_SOURCE);
  return { current, touch: current * again, load: current * R_LOAD };
}
