/** 두 점전하 사이의 힘[N]. 전하는 μC, 거리는 m. +면 밀고 −면 당긴다 */
export const K = 9e9;
export const force = (q1: number, q2: number, r: number) => (K * q1 * 1e-6 * q2 * 1e-6) / (r * r) || 0;
