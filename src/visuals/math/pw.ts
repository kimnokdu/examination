const RAD = Math.PI / 180;
const ROOT3 = 1.732; // 시험 풀이에서 쓰는 값. 문항의 3,464 V·3,810 V 와 맞춘다.

/** 등가선간거리 */
export const equivalentSpacing = (d1: number, d2: number, d3: number): number => Math.cbrt(d1 * d2 * d3);

/** 3상 선로 전압강하 [V]. ir·ix 는 한 상에서 전압 방향(가로) 성분, line 은 선간전압으로 본 강하 */
export function voltageDrop(I: number, R: number, X: number, pf: number): { sin: number; ir: number; ix: number; perPhase: number; line: number } {
  const sin = Math.sqrt(1 - pf * pf);
  const ir = I * R * pf;
  const ix = I * X * sin;
  return { sin, ir, ix, perPhase: ir + ix, line: ROOT3 * (ir + ix) };
}

/** 송전전력 [MW] (선간전압 kV, 1선당 리액턴스 Ω, 상차각 도) */
export const transferPower = (Vs: number, Vr: number, X: number, deltaDeg: number): number => ((Vs * Vr) / X) * Math.sin(deltaDeg * RAD);

export interface DemandLoad { peak: number; at: number }

/** 종 모양 하루 부하 [kW]. t 와 at 은 시각(h) */
export const bellLoad = (t: number, { peak, at }: DemandLoad): number => peak * Math.exp(-(((t - at) / 4) ** 2));

/** 첫 수용가는 14시, 둘째는 d 시간 늦게, 셋째는 d 시간 일찍 최대가 된다 */
export const spreadLoads = (peaks: readonly number[], d: number): DemandLoad[] =>
  peaks.map((peak, i) => ({ peak, at: 14 + (i === 0 ? 0 : i === 1 ? d : -d) }));

/** 합성 최대전력과 그 시각 */
export function totalPeak(loads: readonly DemandLoad[]): { value: number; at: number } {
  let best = { value: 0, at: 0 };
  for (let i = 0; i <= 2400; i++) {
    const at = i / 100;
    const value = loads.reduce((s, l) => s + bellLoad(at, l), 0);
    if (value > best.value) best = { value, at };
  }
  return best;
}

/** 합성 최대가 target 이 되는 시각 차 d [h] (이분법). 시각 차를 벌릴수록 합성 최대는 줄어든다 */
export function spreadForTotal(peaks: readonly number[], target: number): number {
  let lo = 0;
  let hi = 10;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (totalPeak(spreadLoads(peaks, m)).value > target) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

const surgeRaw = (t: number) => Math.exp(-t / 40) - Math.exp(-t / 1.5);
const SURGE_PEAK_AT = Math.log(40 / 1.5) / (1 / 1.5 - 1 / 40);
/** 뇌서지 파형. t 는 μs, 최대값 1 */
export const surgeWave = (t: number): number => (t <= 0 ? 0 : surgeRaw(t) / surgeRaw(SURGE_PEAK_AT));

/** 파고값 peak 인 서지가 spark 에 처음 닿는 시각 [μs]. peak >= spark 일 때만 뜻이 있다 */
export function sparkTime(peak: number, spark: number): number {
  let lo = 0;
  let hi = SURGE_PEAK_AT;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (peak * surgeWave(m) < spark) lo = m; else hi = m;
  }
  return hi;
}

/** 피뢰기를 단 기기의 단자전압. 서지가 spark 에 닿으면 방전하고, 그 뒤로는 limit 이하로 눌린다. */
export function arresterVoltage(t: number, peak: number, spark: number, limit: number): number {
  const v = peak * surgeWave(t);
  if (peak < spark) return v;
  return t < sparkTime(peak, spark) ? v : Math.min(v, limit);
}

/** 수력 출력 [kW] */
export const hydroPower = (Q: number, H: number, eta = 1): number => 9.8 * Q * H * eta;

/** 소도체 n 개(반지름 r, 이웃과의 간격 s)를 묶은 복도체의 등가 반지름: ⁿ√(r·sⁿ⁻¹). 4개는 정사각형이라 하나가 √2·s 떨어져 있다 */
export const bundleRadius = (n: number, r: number, s: number): number => ((n === 4 ? Math.SQRT2 : 1) * r * s ** (n - 1)) ** (1 / n);

/** 복도체 선로의 정수 [mH/km, μF/km]와, 단도체를 1 로 본 코로나 임계전압·송전용량. 길이는 모두 cm */
export function bundledLine(n: number, r = 1.5, s = 40, D = 800): { re: number; L: number; C: number; corona: number; power: number } {
  const line = (k: number) => {
    const re = bundleRadius(k, r, s);
    const log = Math.log10(D / re);
    // 소도체 표면의 최대 전계(전압 1 일 때): 평균 V/(k·r·ln(D/re)) 에 소도체끼리의 영향을 더한다
    const field = (1 + ((2 * r) / s) * (k - 1) * Math.sin(Math.PI / k)) / (k * r * log);
    return { re, L: 0.05 / k + 0.4605 * log, C: 0.02413 / log, field };
  };
  const [one, now] = [line(1), line(n)];
  return { re: now.re, L: now.L, C: now.C, corona: one.field / now.field, power: one.L / now.L };
}

/** 소호리액터의 L 이 공진값의 ratio 배일 때, 충전전류 I_C 를 1 로 본 리액터 전류와 지락전류(+ 는 진상, − 는 지상) */
export const petersen = (ratio: number): { il: number; ig: number } => ({ il: 1 / ratio, ig: 1 - 1 / ratio });
