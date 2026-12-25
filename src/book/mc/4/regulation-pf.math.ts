/** 전압변동률. p 는 %저항강하, q 는 %리액턴스강하, theta 는 역률각(도, 지상 +, 진상 −) */
const rad = (d: number) => (d * Math.PI) / 180;

/** 2차 단자전압 V₂ₙ 을 100% 로 볼 때, 강하의 V₂ₙ 방향 성분(along)과 직각 성분(across, 앞선 쪽 +) */
export const dropParts = (p: number, q: number, theta: number) => ({
  along: p * Math.cos(rad(theta)) + q * Math.sin(rad(theta)),
  across: q * Math.cos(rad(theta)) - p * Math.sin(rad(theta)),
});
/** 근사식 ε = p cosθ + q sinθ [%] */
export const regulation = (p: number, q: number, theta: number) => dropParts(p, q, theta).along;
/** 무부하 전압의 크기를 그대로 셈한 값 [%] */
export function exactRegulation(p: number, q: number, theta: number) {
  const { along, across } = dropParts(p, q, theta);
  return Math.hypot(100 + along, across) - 100;
}
export const percentImpedance = (p: number, q: number) => Math.hypot(p, q);
/** ε 이 가장 큰 역률각(지상) */
export const maxAngle = (p: number, q: number) => (Math.atan2(q, p) * 180) / Math.PI;
/** ε 이 0인 역률각(진상) */
export const zeroAngle = (p: number, q: number) => (-Math.atan2(p, q) * 180) / Math.PI;

/**
 * 부하율 m 일 때의 2차 단자전압 [정격전압의 %]. 1차 전압은 정격 부하(m = 1)에서 100 이 되게 맞춰 둔다.
 * 강하는 전류에 비례하므로 무부하 100 + ε 에서 m·ε 만큼 내려온다(근사식).
 */
export const terminalVoltage = (p: number, q: number, theta: number, m: number) => 100 + (1 - m) * regulation(p, q, theta);
