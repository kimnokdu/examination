export function divide(k: number) {
  const weights = [1, 1 + k, 1 + 3 * k + k * k];
  const sum = weights.reduce((a, b) => a + b);
  const volts = weights.map((w) => Math.round((34100 * w) / sum) / 1000);
  if (!k) volts.fill(34.1 / 3);
  else volts[1] = 34.1 - volts[0] - volts[2];
  return { volts, eff: (100 * sum) / (3 * weights[2]) };
}

/**
 * 애자 n 장의 전압 분담(합이 1). 위(철탑)에서부터 적는다.
 * 한 장의 용량을 1 로 보고, 중간 금구마다 철탑 쪽 용량이 k, 전선 쪽 용량이 m 이다.
 * 금구에 드나드는 전류를 맞춘 식 (v_i − v_{i−1}) + k v_i = (v_{i+1} − v_i) + m (1 − v_i) 을 위에서부터 지워 푼다.
 */
export function chain(n: number, k: number, m: number): number[] {
  const c: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const den = 2 + k + m - (i ? c[i - 1] : 0);
    c[i] = 1 / den;
    d[i] = (m + (i === n - 2 ? 1 : 0) + (i ? d[i - 1] : 0)) / den;
  }
  const v = [1];
  for (let i = n - 2; i >= 0; i--) v.unshift(d[i] + (i < n - 2 ? c[i] * v[0] : 0));
  return v.map((x, i) => x - (i ? v[i - 1] : 0));
}
/** 그림이 쓰는 열 장. 대지 용량비는 본문의 보기와 같은 0.1 */
export const TEN = { n: 10, k: 0.1 };
/** 열 장의 분담을 0.1 % 자리로. 합이 꼭 100 이 되게 버린 몫이 큰 것부터 올린다 */
export function shares(m: number) {
  const u = chain(TEN.n, TEN.k, m);
  const raw = u.map((x) => x * 1000);
  const cut = raw.map(Math.floor);
  const left = 1000 - cut.reduce((a, b) => a + b, 0);
  [...raw.keys()].sort((a, b) => raw[b] - cut[b] - (raw[a] - cut[a])).slice(0, left).forEach((i) => { cut[i]++; });
  return { percent: cut.map((x) => x / 10), least: u.indexOf(Math.min(...u)) + 1, most: u.indexOf(Math.max(...u)) + 1 };
}
