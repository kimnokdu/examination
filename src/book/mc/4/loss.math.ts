/** 변압기의 손실과 효율. 전력은 [W], 용량 pn 은 [VA], m 은 부하율 */

/** 정격(60 Hz, 정격전압)에서의 히스테리시스손과 와류손 [W]. 그림과 글의 본보기 */
export const IRON = { ph: 400, pe: 100, f: 60 };

/**
 * 전압이 정격의 v 배, 주파수가 f 일 때. 자속밀도의 최댓값은 v/f 에 비례한다.
 * 히스테리시스손은 f·Bm² (Bm² 에 비례한다고 본 어림), 와류손은 (f·Bm)² 에 비례한다.
 */
export function ironLoss(v: number, f: number) {
  const b = (v * IRON.f) / f;
  const ph = IRON.ph * (f / IRON.f) * b * b;
  const pe = IRON.pe * ((f / IRON.f) * b) ** 2;
  return { b, ph, pe };
}

export const copperAt = (pc: number, m: number) => m * m * pc;
export const efficiency = (pn: number, pf: number, pi: number, pc: number, m: number) => (m * pn * pf) / (m * pn * pf + pi + copperAt(pc, m));
export const bestLoad = (pi: number, pc: number) => Math.sqrt(pi / pc);

/** 전일효율 그림의 하루: [시간, 부하율]. 역률 1 */
export const DAY: readonly (readonly [number, number])[] = [[6, 0], [6, 1], [6, 0.5], [6, 0]];
/** 전부하 손실의 합이 300 W 로 같은 10 kVA 변압기 둘 */
export const UNITS = { low: { pi: 80, pc: 220 }, high: { pi: 220, pc: 80 } };
export const UNIT_PN = 10000;

export const loadAt = (hour: number, day = DAY) => {
  let t = 0;
  for (const [h, m] of day) { t += h; if (hour < t) return m; }
  return day[day.length - 1][1];
};

/** 0시부터 hour 시까지의 전력량 [kWh] */
export function energy(hour: number, pi: number, pc: number, pn = UNIT_PN, day = DAY) {
  let t = 0;
  let out = 0;
  let cu = 0;
  for (const [h, m] of day) {
    const d = Math.max(0, Math.min(h, hour - t));
    out += (m * pn * d) / 1000;
    cu += (copperAt(pc, m) * d) / 1000;
    t += h;
  }
  return { out, iron: (pi * Math.max(0, Math.min(t, hour))) / 1000, copper: cu };
}
