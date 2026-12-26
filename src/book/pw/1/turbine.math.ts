/** 1-3: 비속도, 속도조정률, 양수발전 */

/** 비속도 [m·kW]. N [rpm], P: 러너 하나(펠턴은 노즐 하나)의 출력 [kW], H [m] */
export const specificSpeed = (N: number, P: number, H: number): number => (N * Math.sqrt(P)) / H ** 1.25;
/** 60 Hz 의 동기속도 */
export const speedOf = (poles: number): number => (120 * 60) / poles;

/** 널리 쓰는 대략의 범위 */
export const TYPES = [
  { name: '펠턴', ns: [12, 23], head: [200, 1000] },
  { name: '프란시스', ns: [60, 350], head: [30, 500] },
  { name: '사류', ns: [150, 350], head: [40, 200] },
  { name: '카플란', ns: [350, 900], head: [5, 80] },
] as const;
/** 비속도와 낙차가 모두 범위에 드는 수차 */
export const fitting = (ns: number, H: number): string[] => TYPES.filter((t) => ns >= t.ns[0] && ns <= t.ns[1] && H >= t.head[0] && H <= t.head[1]).map((t) => t.name);

/** 속도조정률 droop(소수)인 발전기의 출력 [정격의 %]. 60 Hz 에서 50% 를 내던 것 */
export const droopOutput = (f: number, droop: number): number => Math.min(100, Math.max(0, 50 + ((60 - f) / 60 / droop) * 100));

/** 보기의 하루 부하(눈금 값). h 는 시각 */
export const load = (h: number): number => 55 + 30 * Math.exp(-(((h - 11) / 3.2) ** 2)) + 36 * Math.exp(-(((h - 19) / 3) ** 2));
export const PUMP = { power: 16, hours: [0, 6], generate: [[10, 12], [18, 20]] } as const;
export const pumping = (h: number): boolean => h >= PUMP.hours[0] && h < PUMP.hours[1];
export const generating = (h: number): boolean => PUMP.generate.some(([a, b]) => h >= a && h < b);
/** 밤 6시간의 양수 전력량에 종합효율을 곱한 것이 낮의 발전 전력량이 된다 */
export function pumpedDay(eta: number) {
  const used = PUMP.power * (PUMP.hours[1] - PUMP.hours[0]);
  const hours = PUMP.generate.reduce((s, [a, b]) => s + b - a, 0);
  return { used, made: used * eta, power: (used * eta) / hours };
}
/** 상부 저수지에 찬 몫(0~1). 올린 물의 양만큼 내려 쓴다(손실은 물이 아니라 에너지에서 난다) */
export function upperLevel(h: number): number {
  const up = Math.min(1, Math.max(0, (h - PUMP.hours[0]) / (PUMP.hours[1] - PUMP.hours[0])));
  const total = PUMP.generate.reduce((s, [a, b]) => s + b - a, 0);
  const down = PUMP.generate.reduce((s, [a, b]) => s + Math.min(b - a, Math.max(0, h - a)), 0) / total;
  return up - down;
}
