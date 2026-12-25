/**
 * 배전압 정류(이상적인 다이오드). 전원 √2E·sin(wt) 가 + 인 쪽에서 C1 을, − 인 쪽에서 C2 를 채운다.
 * 전압은 √2E 를 1 로 잰다. tau = ωRC (R 은 부하, C 는 콘덴서 하나). Infinity 면 부하가 없다.
 */
export interface DoublerSample { s: number; v1: number; v2: number; d1: boolean; d2: boolean }
export const STEPS_PER_CYCLE = 1440;

/** 몇 주기 돌려 자리 잡은 마지막 한 주기 */
export function doublerCycle(tau: number, cycles = 30): DoublerSample[] {
  const dw = (Math.PI * 2) / STEPS_PER_CYCLE;
  let [v1, v2] = [0, 0];
  const out: DoublerSample[] = [];
  for (let i = 0; i <= cycles * STEPS_PER_CYCLE; i++) {
    const s = Math.sin(i * dw);
    // 부하 전류는 직렬인 두 콘덴서를 똑같이 비운다
    const drop = i ? ((v1 + v2) / tau) * dw : 0;
    v1 -= drop; v2 -= drop;
    const d1 = s > v1 + 1e-12;
    const d2 = -s > v2 + 1e-12;
    if (d1) v1 = s;
    if (d2) v2 = -s;
    if (i >= (cycles - 1) * STEPS_PER_CYCLE && i < cycles * STEPS_PER_CYCLE) out.push({ s, v1, v2, d1, d2 });
  }
  return out;
}
