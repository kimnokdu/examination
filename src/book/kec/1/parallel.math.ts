/** 병렬 전선. 상 번호 0, 1, 2 는 L1, L2, L3 */
export const ARRANGEMENTS = {
  /** 금속관마다 세 상을 한 가닥씩 */
  mixed: [[0, 1, 2], [0, 1, 2]],
  /** 같은 상의 두 가닥을 한 관에 */
  same: [[0, 0], [1, 1], [2, 2]],
} as const;
export type Arrangement = keyof typeof ARRANGEMENTS;

/** 위상 q(0~1)에서 상 k 의 순시 전류(한 가닥의 최댓값을 1 로). 상순 L1-L2-L3 */
export const current = (k: number, q: number) => Math.cos(2 * Math.PI * (q - k / 3));
/** 금속관 하나를 지나는 전류의 합 */
export const net = (phases: readonly number[], q: number) => phases.reduce((sum, k) => sum + current(k, q), 0);

/** 저항만 볼 때 같은 굵기, 같은 재료의 두 가닥이 나누는 전류 [A]. 저항이 길이에 비례하므로 전류는 길이에 반비례한다 */
export const split = (total: number, l1: number, l2: number): [number, number] => [(total * l2) / (l1 + l2), (total * l1) / (l1 + l2)];
