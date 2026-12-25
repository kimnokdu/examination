/** 모양별 인덕턴스. 공기(μ0) 중, 도선의 μs = 1. 1 m 마다의 값은 μH/m 로 낸다 */
export type Shape = 'solenoid' | 'coax' | 'pair';
const MU0 = 4e-7 * Math.PI;
/** 그림의 솔레노이드: 길이 40 cm, 반지름 2 cm */
export const SOL = { len: 0.4, radius: 0.02 };
/** 긴 솔레노이드 μ0 N² S / l [mH] */
export const solenoid = (N: number) => ((MU0 * N * N * Math.PI * SOL.radius ** 2) / SOL.len) * 1e3;
/** 속이 찬 둥근 도선 한 가닥의 내부 인덕턴스 μ0/8π [μH/m] */
export const INNER = (MU0 / (8 * Math.PI)) * 1e6;
/** 동축선. ratio = b/a */
export const coaxOuter = (ratio: number) => (MU0 / (2 * Math.PI)) * Math.log(ratio) * 1e6;
export const coax = (ratio: number) => coaxOuter(ratio) + INNER;
/** 왕복 전선. ratio = D/a (D ≫ a 일 때) */
export const pairOuter = (ratio: number) => (MU0 / Math.PI) * Math.log(ratio) * 1e6;
export const pair = (ratio: number) => pairOuter(ratio) + 2 * INNER;
/** 기하학적 평균반지름 a·e^(−1/4) 의 비 */
export const GMR = Math.exp(-0.25);

/** 동축선의 안 도체와 그 바깥. x = r/a. B 를 겉(r = a)의 값으로 나눈 값 */
export const field = (x: number) => (x <= 1 ? x : 1 / x);
/** x 자리의 자속이 전체 전류 가운데 얼마와 얽히나 */
export const linked = (x: number) => Math.min(1, x * x);
/** 축에서 x = r/a 까지 모은 1 m 마다의 인덕턴스 [μH/m] */
export const upTo = (x: number) => (x <= 1 ? INNER * x ** 4 : INNER + coaxOuter(x));
