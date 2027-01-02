/**
 * 유입변압기를 한 덩어리로 본 온도상승. 나중에 머무는 온도상승은 손실에 비례한다고 놓는다.
 * 정격 부하의 손실에서 꼭 한도가 되게 잡은 예시 값이다.
 */
export const LIMIT = 50;
/** 시정수 [h] */
export const TAU = 3;
/** 전부하 동손 ÷ 철손 */
export const RATIO = 3;

/** 부하율 m 을 계속 걸 때 머무는 온도상승 [K] */
export const final = (m: number) => (LIMIT * (1 + RATIO * m * m)) / (1 + RATIO);
/** 온도상승 from 에서 시작해 부하율 m 을 t 시간 건 뒤 */
export const rise = (t: number, m: number, from: number) => final(m) + (from - final(m)) * Math.exp(-t / TAU);
/** 한도에 닿는 시간 [h]. 닿지 않으면 null */
export function hoursToLimit(m: number, from: number): number | null {
  const f = final(m);
  return f <= LIMIT + 1e-9 ? null : TAU * Math.log((f - from) / (f - LIMIT));
}
