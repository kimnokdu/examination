/**
 * 수용가 두 곳의 하루 부하. 시각 h 의 부하[kW]는 평균 + 출렁임 × (삼각 봉우리 − 1.5) 다.
 * 삼각 봉우리는 꼭대기 6, 6시간 떨어지면 0 이고 24시간의 평균이 1.5 라서, 출렁임을 바꾸어도 하루 전력량은 그대로다.
 */
export const USERS = [
  { name: 'A', mean: 40, capacity: 100, at: 10 },
  { name: 'B', mean: 30, capacity: 100, at: 10 },
] as const;

export const bump = (h: number, at: number) => {
  const d = (((h - at) % 24) + 24) % 24;
  return Math.max(0, 6 - Math.min(d, 24 - d));
};

/** swing: 출렁임[kW/칸] 0~6, shift: B의 최대가 A보다 늦은 시간 0~6 */
export const load = (user: number, h: number, swing: number, shift: number) => {
  const u = USERS[user];
  return u.mean + swing * (bump(h, u.at + (user === 1 ? shift : 0)) - 1.5);
};
export const total = (h: number, swing: number, shift: number) => load(0, h, swing, shift) + load(1, h, swing, shift);

export const HOURS = Array.from({ length: 25 }, (_, h) => h);

/** 정각의 값으로 셈해도 꺾임이 모두 정각이라 최대와 평균이 정확하다 */
export function summary(swing: number, shift: number) {
  const day = HOURS.slice(0, 24);
  const peaks = USERS.map((_, i) => Math.max(...day.map((h) => load(i, h, swing, shift))));
  const sum = peaks[0] + peaks[1];
  const combined = Math.max(...day.map((h) => total(h, swing, shift)));
  const average = day.reduce((s, h) => s + total(h, swing, shift), 0) / 24;
  const capacity = USERS[0].capacity + USERS[1].capacity;
  return {
    peaks, sum, combined, average, capacity,
    demand: sum / capacity,
    diversity: sum / combined,
    loadFactor: average / combined,
  };
}

/** 변압기 용량[kVA]: 설비용량 × 수용률을 더해 부등률로 나누고 역률로 나눈다 */
export const transformerKva = (users: readonly { kw: number; demand: number }[], diversity: number, pf: number) =>
  users.reduce((s, u) => s + u.kw * u.demand, 0) / diversity / pf;

/** 직렬리액터: n 고조파에서 직렬 공진이 되는 리액터 리액턴스는 콘덴서 리액턴스의 1/n² 배 */
export const resonantRatio = (n: number) => 1 / (n * n);
/** n 고조파에서 콘덴서 가지의 리액턴스를 X_C(기본파) 로 나눈 값. 양수면 유도성 */
export const branchReactance = (ratio: number, n: number) => ratio * n - 1 / n;
/** 직렬리액터를 넣으면 콘덴서 단자전압은 모선 전압의 1/(1 − ratio) 배 */
export const capacitorVoltage = (ratio: number) => 1 / (1 - ratio);

/** 손실계수의 어림값. F는 부하율, alpha는 부하의 모양에 따른 계수(대략 0.1~0.4) */
export const lossFactor = (F: number, alpha: number) => alpha * F + (1 - alpha) * F * F;
