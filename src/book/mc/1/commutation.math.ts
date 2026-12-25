/** 정류: 브러시가 코일을 단락하는 동안(때 u = 0~1) 코일의 전류가 +1 에서 −1 로 바뀌는 길. 전류는 I_c 가 1 */
export type CommutationKind = 'linear' | 'under' | 'over' | 'sine';
const BEND = 2.2;
export function coilCurrent(u: number, kind: CommutationKind): number {
  switch (kind) {
    case 'linear': return 1 - 2 * u;
    case 'under': return 1 - 2 * u ** BEND;
    case 'over': return 2 * (1 - u) ** BEND - 1;
    case 'sine': return Math.cos(Math.PI * u);
  }
}
/** 브러시에서 먼저 벗어나는 정류자편(lead)과 뒤따라 들어오는 편(tail)으로 흐르는 전류. 둘을 더하면 늘 2 */
export const barCurrents = (u: number, kind: CommutationKind) => { const i = coilCurrent(u, kind); return { lead: 1 + i, tail: 1 - i }; };
/** 브러시와 닿은 곳의 전류밀도. 고르게 흐를 때가 1. 닿은 넓이는 때에 비례해 준다 */
export function density(u: number, kind: CommutationKind) {
  const v = Math.min(1 - 1e-4, Math.max(1e-4, u));
  const { lead, tail } = barCurrents(v, kind);
  return { lead: lead / (2 * (1 - v)), tail: tail / (2 * v) };
}
/** 리액턴스 전압의 평균: 정류주기 T [s] 동안 전류가 I 에서 −I 로 바뀐다 */
export const reactanceVoltage = (L: number, I: number, T: number) => (L * 2 * I) / T;
