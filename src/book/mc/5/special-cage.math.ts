/** 5-7절의 그림이 쓰는 식. 그림과 시험이 같은 식을 본다. */
import { skinDepth } from '../../em/7/skin.math';
import { abs, add, circuit, div, M, mul, powers, syncRpm, type C } from './induction.math';

export const F1 = 60;
/** 홈의 모양: 보통 농형, 심구형, 2중 농형 */
export type Slot = 'plain' | 'deep' | 'double';
export const SLOT_NAME: Record<Slot, string> = { plain: '보통 농형', deep: '심구형', double: '2중 농형' };

/* ── 심구형: 폭이 홈과 같은 구리 막대 ── y 는 바닥에서 잰 높이의 비(0~1) */
/** 막대의 높이 [mm] */
export const DEEP_H = 34;
/** 막대의 높이를 침투깊이로 나눈 값 */
export const depthRatio = (s: number) => DEEP_H / (skinDepth(F1 * s, 'copper') * 1000);
/** cosh((1+j)u) 의 크기 */
const coshAbs = (u: number) => Math.sqrt((Math.cosh(2 * u) + Math.cos(2 * u)) / 2);
/** 전류밀도의 크기. 맨 위를 1로 */
export const deepDensity = (y: number, s: number) => { const q = depthRatio(s); return coshAbs(q * y) / coshAbs(q); };
/** 직류일 때에 견준 막대의 저항과 홈 누설리액턴스(주파수가 같을 때의 비) */
export function deepFactors(s: number) {
  const q = depthRatio(s);
  if (q < 0.05) return { kr: 1, kx: 1 };
  const d = Math.cosh(2 * q) - Math.cos(2 * q);
  return { kr: (q * (Math.sinh(2 * q) + Math.sin(2 * q))) / d, kx: (3 * (Math.sinh(2 * q) - Math.sin(2 * q))) / (2 * q * d) };
}

/* ── 2차 1상의 값: E₂ = 1 로 본 비. 셋 다 작은 슬립에서 거의 같은 저항으로 보이게 맞추었다 ── */
export const PLAIN = { r: 0.03, x: 0.2 };
export const OUTER = { r: 0.2, x: 0.05 };
export const INNER = { r: 1 / (1 / PLAIN.r - 1 / OUTER.r), x: 0.25 };
/** 두 농형이 함께 얽히는 누설리액턴스 */
export const SHARED = 0.1;
/** 심구형: 막대와 단락환의 저항, 홈과 나머지의 누설리액턴스 */
const DEEP = { bar: 0.018, end: 0.012, slot: 0.13, rest: 0.14 };
export function branch(s: number, { r, x }: { r: number; x: number }): C { return s === 0 ? [0, 0] : div([1, 0], [r / s, x]); }
export function deepBranch(s: number) { const k = deepFactors(s); return { r: DEEP.bar * k.kr + DEEP.end, x: DEEP.slot * k.kx + DEEP.rest }; }
/** 2중 농형: 두 농형이 나란히 있고 그 앞에 함께 얽히는 누설이 있다. 두 전류와 그 합 */
export function double(s: number) {
  if (s === 0) return { outer: [0, 0] as C, inner: [0, 0] as C, sum: [0, 0] as C };
  const [yo, yi] = [branch(s, OUTER), branch(s, INNER)];
  const zp = div([1, 0], add(yo, yi));
  const sum = div([1, 0], add([0, SHARED], zp));
  const E = mul(sum, zp);
  return { outer: mul(E, yo), inner: mul(E, yi), sum };
}
/** 2차 전류(복소수). E₂ 가 기준 */
export const current = (s: number, kind: Slot): C => (kind === 'double' ? double(s).sum : branch(s, kind === 'deep' ? deepBranch(s) : PLAIN));
/** 정격으로 삼은 슬립 */
export const S_RATED = 0.03;
const UNIT = current(S_RATED, 'plain');
/** 토크(= 2차 입력)와 전류. 보통 농형이 정격 슬립에서 내는 값을 1로 */
export const torque = (s: number, kind: Slot) => current(s, kind)[0] / UNIT[0];
/** 2중 농형에서 한쪽 농형이 내는 토크: 그쪽 저항이 받는 2차 입력 */
export const partTorque = (s: number, part: 'outer' | 'inner') => (s === 0 ? 0 : (abs(double(s)[part]) ** 2 * (part === 'outer' ? OUTER : INNER).r) / s / UNIT[0]);
export const amps = (s: number, kind: Slot) => abs(current(s, kind)) / abs(UNIT);
export const pf = (s: number, kind: Slot) => { const i = current(s, kind); return i[0] / abs(i); };

/** 2중 농형의 두 막대가 만드는 전류밀도. 바깥 막대는 저항이 큰 합금, 안쪽은 굵은 구리 */
export const AREA = { outer: 0.3, inner: 0.7 };
/** 그림의 화살표: 막대의 전류밀도를 그 슬립에서 가장 큰 곳을 1로 본 값 */
export function doubleDensity(s: number) {
  const d = double(s);
  const [o, i] = [abs(d.outer) / AREA.outer, abs(d.inner) / AREA.inner];
  const m = Math.max(o, i);
  return { outer: o / m, inner: i / m };
}
/** 안쪽 농형이 나르는 전류의 몫: 두 전류의 크기 합에 견준 것 */
export const innerShare = (s: number) => { const d = double(s); return abs(d.inner) / (abs(d.outer) + abs(d.inner)); };
/** 전류 i(+z)의 아래쪽을 감는 누설자속이 홈을 건너는 방향: B ∝ ẑ × r̂, r̂ 은 전류에서 그 자리로 */
export const leakDir = (up: 1 | -1) => ({ x: -up, y: 0 });

/* ── 홈을 건너는 누설자속 ── 그림의 막대: 아래에서 위로 [바닥, 꼭대기] 와 폭. 단위는 그림의 눈금 */
export interface Bar { y0: number; y1: number; w: (y: number) => number; mid: number }
const round = (c: number, r: number): Bar => ({ y0: c - r, y1: c + r, mid: c, w: (y) => 2 * Math.sqrt(Math.max(0, r * r - (y - c) ** 2)) });
export const R_OUTER = 0.25, R_INNER = 0.42;
/** 홈의 꼭대기(공극)가 y = 0 */
export const BARS: Record<Slot, Bar[]> = {
  plain: [{ y0: -0.95, y1: -0.15, mid: -0.55, w: () => 0.56 }],
  deep: [{ y0: -2.05, y1: -0.15, mid: -1.1, w: () => 0.34 }],
  double: [round(-1.52, R_INNER), round(-0.42, R_OUTER)],
};
/** 막대 사이의 좁은 틈과 홈 입구의 폭 */
export const SLIT = 0.14;
/** 슬립 s 일 때 높이 y 의 전류밀도. 홈 전체의 전류가 같을 때 고르게 흐르는 값을 1로 */
export function density(y: number, s: number, kind: Slot) {
  if (kind === 'plain') return 1;
  if (kind === 'deep') {
    const [b] = BARS.deep, q = depthRatio(s);
    // 평균에 견준 맨 위의 값: |γh / tanh γh|
    const top = Math.SQRT2 * q * Math.sqrt((Math.cosh(2 * q) + Math.cos(2 * q)) / (Math.cosh(2 * q) - Math.cos(2 * q)));
    return top * deepDensity((y - b.y0) / (b.y1 - b.y0), s);
  }
  const d = double(s), all = abs(d.sum);
  return y < BARS.double[0].y1 ? abs(d.inner) / all / AREA.inner : abs(d.outer) / all / AREA.outer;
}
/** 높이 y 아래에 든 전류(홈 전체가 1). 높이 y 를 건너는 누설자속은 이것에 비례한다 */
export function enclosed(y: number, s: number, kind: Slot) {
  if (kind !== 'double') {
    const [b] = BARS[kind], u = Math.min(1, Math.max(0, (y - b.y0) / (b.y1 - b.y0)));
    if (kind === 'plain') return u;
    const q = depthRatio(s), sinhAbs = (v: number) => Math.sqrt((Math.cosh(2 * v) - Math.cos(2 * v)) / 2);
    return sinhAbs(q * u) / sinhAbs(q);
  }
  const d = double(s), all = abs(d.sum);
  const part = (b: Bar) => { const r = (b.y1 - b.y0) / 2, h = Math.min(r, Math.max(-r, y - b.mid)); return 0.5 + (h * Math.sqrt(r * r - h * h) + r * r * Math.asin(h / r)) / (Math.PI * r * r); };
  const [i, o] = [part(BARS.double[0]), part(BARS.double[1])];
  return Math.hypot(d.inner[0] * i + d.outer[0] * o, d.inner[1] * i + d.outer[1] * o) / all;
}
const slotWidth = (y: number, kind: Slot) => { const b = BARS[kind].find((q) => y >= q.y0 && y <= q.y1); return b ? Math.max(SLIT, b.w(y)) : SLIT; };
/** 누설자속의 선: 선 하나가 같은 크기의 자속이 되도록 고른 높이들(아래에서 위로). 막대가 있는 높이만 센다 */
export function leakLines(s: number, kind: Slot, lines = 8) {
  const N = 400, y0 = BARS[kind][0].y0, y1 = BARS[kind][BARS[kind].length - 1].y1;
  const walk = (slip: number) => { let f = 0; return Array.from({ length: N }, (_, i) => { const y = y0 + ((i + 0.5) / N) * (y1 - y0); f += (enclosed(y, slip, kind) / slotWidth(y, kind)) * ((y1 - y0) / N); return { y, f }; }); };
  const full = walk(S_RATED)[N - 1].f;
  const now = walk(s), out: number[] = [];
  for (let k = 0; k < lines + 2; k++) { const hit = now.find((p) => p.f >= ((k + 0.5) / lines) * full); if (hit) out.push(hit.y); }
  return out;
}

/* ── 유도발전기: 5-2절의 전동기를 전원에 이은 채 축을 돌린다 ── */
/** n = N/Ns. 전원에서 받는 유효전력 P [kW] 와 지상 무효전력 Q [kvar]. 음수면 전원으로 보낸다 */
export function gridPower(n: number) {
  const s = 1 - n;
  const c = circuit(s);
  const p = powers(s);
  return { s, N: n * syncRpm(M), P: p.P1 / 1000, Q: (-3 * M.V1 * c.I1[1]) / 1000, shaft: p.Po / 1000, I: abs(c.I1) };
}

/* ── 유도전압조정기 ── */
export const REG = { V1: 200, E2: 40 };
/** alpha: 회전자를 돌린 전기각(도) */
export function regulator(alpha: number, three: boolean) {
  const a = (alpha * Math.PI) / 180;
  const e: C = three ? [REG.E2 * Math.cos(a), REG.E2 * Math.sin(a)] : [REG.E2 * Math.cos(a), 0];
  const v: C = [REG.V1 + e[0], e[1]];
  return { e, v, V2: abs(v), shift: (Math.atan2(v[1], v[0]) * 180) / Math.PI };
}
