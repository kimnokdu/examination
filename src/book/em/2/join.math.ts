/** 콘덴서의 접속. 용량은 μF, 전압은 V, 전하는 μC, 에너지는 μJ */
export type Join = 'parallel' | 'series';
export const parallel = (...c: number[]) => c.reduce((s, v) => s + v, 0);
export const series = (...c: number[]) => 1 / c.reduce((s, v) => s + 1 / v, 0);
export const energy = (c: number, v: number) => (c * v * v) / 2;

/** 전원 V 에 두 콘덴서를 이었을 때 각각의 전압과 전하 */
export function share(kind: Join, c1: number, c2: number, v: number) {
  const C = kind === 'parallel' ? parallel(c1, c2) : series(c1, c2);
  const Q = C * v;
  const v1 = kind === 'parallel' ? v : Q / c1;
  const v2 = kind === 'parallel' ? v : Q / c2;
  return { C, Q, v1, v2, q1: c1 * v1, q2: c2 * v2 };
}

/** 충전해 둔 두 콘덴서의 같은 쪽 판끼리 잇는다. v2 가 음수면 반대 극끼리 이은 것. g 는 옮겨 간 정도(0~1) */
export function join(c1: number, v1: number, c2: number, v2: number, g = 1) {
  const end = (c1 * v1 + c2 * v2) / (c1 + c2);
  const a = v1 + (end - v1) * g;
  const b = v2 + (end - v2) * g;
  const before = energy(c1, v1) + energy(c2, v2);
  const stored = energy(c1, a) + energy(c2, b);
  return { end, a, b, before, stored, lost: before - stored };
}

/** 충전이 시간 막대의 phase(0~1)까지 갔을 때 다 찬 값에 대한 비. 0.7에서 다 찬다 */
export const charged = (phase: number) => (phase < 0.7 ? (1 - Math.exp((-5 * phase) / 0.7)) / (1 - Math.exp(-5)) : 1);

const tenth = (v: number) => Math.round(v * 10) / 10;
/** 화면에 적는 전하 [μC]. 병렬에서는 합과 Q1 을 먼저 반올림하고 Q2 는 그 차로 적어야 더해서 맞는다. 직렬은 셋이 같다 */
export function shownCharge(kind: Join, s: { Q: number; q1: number }, g: number) {
  const total = tenth(s.Q * g);
  const q1 = kind === 'parallel' ? tenth(s.q1 * g) : total;
  return { total, q1, q2: kind === 'parallel' ? tenth(total - q1) : total };
}
