/** 단상 직권 정류자 전동기의 셈. 전류 I 를 기준(실수)으로 둔다 */

/** 정격: 100 V, 10 A 에서 속도 1(정격속도) */
export const M = { V: 100, R: 1, Xf: 3, Xa: 3, k: 7 } as const;
/** 보상권선이 있으면 전기자 쪽 리액턴스는 누설만 조금 남는다 */
export const XA_COMP = 0.5;
export const reactance = (comp: boolean) => M.Xf + (comp ? XA_COMP : M.Xa);

/** 속도 n(정격 = 1)에서의 전류, 강하, 속도기전력, 역률, 출력, 토크(정격 = 1) */
export function run(n: number, comp = false) {
  const X = reactance(comp);
  const I = M.V / Math.hypot(M.R + M.k * n, X);
  const E = M.k * n * I;
  const [IR, IX] = [I * M.R, I * X];
  return { I, E, IR, IX, pf: (E + IR) / M.V, theta: (Math.atan2(IX, E + IR) * 180) / Math.PI, P: E * I, T: (I / 10) ** 2 };
}

/** 부하 토크 T(정격 = 1)에서 멈추는 속도. ac 가 거짓이면 같은 전압의 직류로 돌린 것 */
export function speedAt(T: number, ac: boolean) {
  const I = 10 * Math.sqrt(T);
  const z2 = (M.V / I) ** 2 - (ac ? reactance(false) ** 2 : 0);
  return (Math.sqrt(Math.max(0, z2)) - M.R) / M.k;
}
/** 속도 n 에서의 토크 */
export const torqueAt = (n: number, ac: boolean) => (ac ? run(n).T : (M.V / (M.R + M.k * n) / 10) ** 2);

export type Feed = 'dc' | 'ac' | 'mixed';
/** 전기자 전류, 자속, 토크의 순시값(최댓값 = 1). 토크는 둘의 곱 */
export function instant(feed: Feed, wt: number) {
  const i = feed === 'dc' ? 1 : Math.sin(wt);
  const phi = feed === 'ac' ? Math.sin(wt) : 1;
  return { i, phi, T: i * phi };
}
