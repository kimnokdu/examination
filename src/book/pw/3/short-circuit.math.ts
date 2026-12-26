/** %임피던스와 3상 단락의 셈. 용량 P 는 MVA, 전압 V 는 선간 kV, 전류는 kA. 저항은 무시하고 리액턴스만 더한다 */
export const percentZ = (baseMva: number, ohm: number, kv: number) => (baseMva * 1000 * ohm) / (10 * kv * kv);
export const rebase = (pz: number, own: number, base: number) => (pz * base) / own;
export const parallel = (...z: number[]) => 1 / z.reduce((s, x) => s + 1 / x, 0);
export const ratedKa = (mva: number, kv: number) => mva / (Math.sqrt(3) * kv);
export const breakerMva = (ratedKv: number, breakKa: number) => Math.sqrt(3) * ratedKv * breakKa;

/** 본문의 계통: 전원 — 154 kV 모선(F1) — 변압기 — (한류리액터) — 22.9 kV 모선(F2) — 선로 — 끝(F3) */
export const GRID = { sourceMva: 2000, trMva: 40, trPz: 10, lineOhm: 1.05, reactorOhm: 0.52441, highKv: 154, lowKv: 22.9 };
export const BREAKERS = { high: { kv: 170, ka: 31.5 }, low: { kv: 25.8, ka: 12.5 } };
export type Plant = 'one' | 'two' | 'reactor';
export type Point = 0 | 1 | 2;

export function fault(base: number, plant: Plant, point: Point) {
  const source = (100 * base) / GRID.sourceMva;
  const one = rebase(GRID.trPz, GRID.trMva, base);
  const tr = plant === 'one' ? one : parallel(one, one);
  const reactor = plant === 'reactor' ? percentZ(base, GRID.reactorOhm, GRID.lowKv) : 0;
  const line = percentZ(base, GRID.lineOhm, GRID.lowKv);
  // 전원에서 고장점까지 차례로 놓인 것
  const chain = point === 0 ? [source] : point === 1 ? [source, tr + reactor] : [source, tr + reactor, line];
  const total = chain.reduce((s, x) => s + x, 0);
  const kv = point === 0 ? GRID.highKv : GRID.lowKv;
  const rated = ratedKa(base, kv);
  const short = (100 / total) * rated;
  const mva = (100 / total) * base;
  // 모선 F1, F2, F3 의 전압(평소의 %). 고장점까지 남은 임피던스의 몫이고, 고장점 너머는 전류가 없어 고장점과 같다
  const volts = [source, source + tr + reactor, source + tr + reactor + line].map((upTo, k) => (k >= point ? 0 : (100 * (total - upTo)) / total));
  const breaker = point === 0 ? BREAKERS.high : BREAKERS.low;
  return { source, tr, reactor, line, total, kv, rated, short, mva, volts, breaker, enough: short <= breaker.ka };
}

/**
 * RL 회로를 t=0 에 단락한 뒤의 전류(정상분의 최댓값이 1). wt 는 라디안,
 * on 은 단락 순간의 전압 위상(도), ratio 는 X/R. 단락 전의 전류는 0 으로 본다.
 */
export function shortWave(wt: number, on: number, ratio: number) {
  const lag = Math.atan(ratio);
  const a = (on * Math.PI) / 180;
  const steady = Math.sin(wt + a - lag);
  const dc = -Math.sin(a - lag) * Math.exp(-wt / ratio);
  return { v: Math.sin(wt + a), steady, dc, i: steady + dc, lag: (lag * 180) / Math.PI };
}
/** 처음 두 주기 안에서 전류의 크기가 가장 큰 값 */
export function firstPeak(on: number, ratio: number) {
  let max = 0;
  for (let k = 0; k <= 1440; k++) max = Math.max(max, Math.abs(shortWave((k * Math.PI) / 360, on, ratio).i));
  return max;
}
