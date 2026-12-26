/**
 * 환상선로(양 끝의 전압이 같은 두 급전점과 같다). 급전점 A 에서 한 바퀴 돌아 A 로 온다.
 * r[k] 는 k 번째 구간의 저항, loads[k] 는 k 번째 구간 끝의 부하 전류. r 은 loads 보다 하나 많다. 모든 부하의 역률은 같다.
 */
export function ring(r: readonly number[], loads: readonly number[]) {
  const total = r.reduce((a, b) => a + b, 0);
  // A 에서 부하 k 까지의 저항
  const at = loads.map((_, k) => r.slice(0, k + 1).reduce((a, b) => a + b, 0));
  // 첫 구간의 전류: 먼 쪽 저항의 비율대로 나눈다
  const first = loads.reduce((s, i, k) => s + (i * (total - at[k])) / total, 0);
  const sections = r.map((_, k) => first - loads.slice(0, k).reduce((a, b) => a + b, 0));
  let v = 0;
  /** 부하점까지의 전압강하 */
  const drops = loads.map((_, k) => (v += sections[k] * r[k]));
  return { sections, drops };
}
/** 개방한(방사상) 선로로 만들었을 때: 마지막 구간을 끊는다 */
export function opened(r: readonly number[], loads: readonly number[]) {
  const sections = r.map((_, k) => loads.slice(k).reduce((a, b) => a + b, 0));
  let v = 0;
  return { sections, drops: loads.map((_, k) => (v += sections[k] * r[k])) };
}
export const loss = (r: readonly number[], sections: readonly number[]) => sections.reduce((s, i, k) => s + i * i * r[k], 0);
