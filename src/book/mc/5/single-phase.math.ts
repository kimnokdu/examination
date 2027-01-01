/** 5-8절의 그림이 쓰는 식. 그림과 시험이 같은 식을 본다. */
import { abs, add, div, mul, type C } from './induction.math';

const TAU = Math.PI * 2;
/** 그림의 방향은 시계 반대가 + */
export interface XY { x: number; y: number }

/* ── 교번자계와 두 회전자계 ── 교번자계의 최댓값이 1, 축은 x */
export const pulsating = (wt: number): XY => ({ x: Math.cos(wt), y: 0 });
export const half = (wt: number, dir: 1 | -1): XY => ({ x: Math.cos(wt) / 2, y: (dir * Math.sin(wt)) / 2 });
/** z 방향 전류 i 가 wire 에 흐를 때 가운데에 생기는 자계의 방향: B ∝ ẑ × (가운데 − 도선) */
export const fieldOfWire = (i: number, wire: XY): XY => ({ x: i * wire.y, y: -i * wire.x });
/** 둘레의 angle 자리에서 회전자를 dir 쪽으로 돌리는 힘의 방향 */
export const turnDir = (angle: number, dir: 1 | -1): XY => ({ x: -dir * Math.sin(angle), y: dir * Math.cos(angle) });

/* ── 두 회전자계로 나눈 등가회로 ── 주권선 1개, 정방향과 역방향의 회로가 직렬이다 */
export const S1 = { V: 220, r1: 3, x1: 4, r2: 4, x2: 4, xm: 90, poles: 4, f: 60 };
export const NS = (120 * S1.f) / S1.poles;
/** 한쪽 회전자계가 보는 임피던스(슬립 s, 2차 저항 k배) */
function side(s: number, k: number): C {
  const zm: C = [0, S1.xm / 2];
  if (Math.abs(s) < 1e-9) return zm;
  const z2: C = [(k * S1.r2) / s / 2, S1.x2 / 2];
  return div(mul(zm, z2), add(zm, z2));
}
/** 속도의 비 n = N/Ns 에서의 토크 [N·m]. plus, minus 는 그림의 +쪽, −쪽으로 도는 자계의 것이고 부호는 미는 쪽이다. 정방향과 역방향은 도는 쪽에 따라 정해지므로 sides 가 가른다 */
export function torques(n: number, k = 1) {
  const s = 1 - n;
  const [zp, zm] = [side(s, k), side(2 - s, k)];
  const I = abs(div([S1.V, 0], add([S1.r1, S1.x1], add(zp, zm))));
  const ws = (TAU * NS) / 60;
  const [plus, minus] = [(I * I * zp[0]) / ws, (-I * I * zm[0]) / ws];
  return { sPlus: s, sMinus: 2 - s, I, plus, minus, net: plus + minus };
}
/** 본문의 이름: 회전자가 도는 쪽의 자계가 정방향, 반대쪽이 역방향이다. 멈춰 있으면 정해지지 않는다 */
export function sides(n: number) {
  if (n === 0) return null;
  const { sPlus, sMinus } = torques(n);
  return n > 0 ? { fwd: '+', back: '−', s: sPlus, sb: sMinus } : { fwd: '−', back: '+', s: sMinus, sb: sPlus };
}
/** 알짜 토크의 꼭대기 */
export function best(k: number) {
  let [n, T] = [0, 0];
  for (let i = 1; i < 2000; i++) { const t = torques(i / 2000, k).net; if (t > T) [n, T] = [i / 2000, t]; }
  return { n, T };
}
/** 알짜 토크가 0이 되는 무부하 속도 */
export function idle(k: number) { let n = 1; while (n > 0 && torques(n, k).net < 0) n -= 1e-4; return n; }

/* ── 보조권선 기동 ── */
export type Start = 'split' | 'cap' | 'run';
export const MAIN: C = [6, 8];
/** 보조권선만의 임피던스와 직렬 콘덴서의 리액턴스 */
export const AUX: Record<Start, { z: C; xc: number }> = { split: { z: [12, 5], xc: 0 }, cap: { z: [12, 5], xc: 14 }, run: { z: [12, 5], xc: 60 } };
export const V0 = 220;
const deg = (a: C) => (Math.atan2(a[1], a[0]) * 180) / Math.PI;
/** 멈춰 있을 때의 두 전류. 두 권선의 권수는 같다고 둔다. lead 는 보조권선 전류가 주권선 전류보다 앞선 각 */
export function startAt(kind: Start) {
  const { z, xc } = AUX[kind];
  const Im = div([V0, 0], MAIN);
  const Ia = div([V0, 0], [z[0], z[1] - xc]);
  const lead = deg(Ia) - deg(Im);
  return { Im, Ia, im: abs(Im), ia: abs(Ia), degM: deg(Im), degA: deg(Ia), lead, torque: abs(Im) * abs(Ia) * Math.sin((lead * Math.PI) / 180) };
}
/** 기동토크. 분상 기동형을 1로 */
export const startRatio = (kind: Start) => startAt(kind).torque / startAt('split').torque;
/** 합성 자계. 주권선의 축은 오른쪽, 보조권선의 축은 아래. flip 이면 보조권선을 거꾸로 이었다 */
export function startField(kind: Start, wt: number, flip: boolean): XY {
  const q = startAt(kind);
  const at = (i: C) => i[0] * Math.cos(wt) - i[1] * Math.sin(wt);
  return { x: at(q.Im), y: (flip ? 1 : -1) * at(q.Ia) };
}

/* ── 셰이딩 코일 ── */
/** 셰이딩 코일의 리액턴스 ÷ 저항 */
export const SHADE_Q = 1;
/** 극의 자속밀도. open: 감지 않은 쪽, shaded: 감은 쪽, ring: 코일의 전류(감은 쪽 자속의 + 방향에 오른나사) */
export function shade(wt: number, q = SHADE_Q) {
  // 감은 쪽: φs = φ₀ + (코일이 만든 자속), 코일 전류 ∝ −dφs/dt  →  φs = φ₀/(1 + jq)
  const s = div([1, 0], [1, q]);
  const r: C = [s[0] - 1, s[1]];
  const at = (i: C) => i[0] * Math.cos(wt) - i[1] * Math.sin(wt);
  return { open: Math.cos(wt), shaded: at(s), ring: at(r) };
}
/** 감지 않은 쪽과 감은 쪽의 가운데 각(오른쪽 극). 왼쪽 극은 180° 돌린 자리 */
export const SHADE_AT = { open: -0.33, shaded: 0.6, edge: 0.3, end: 0.9 };
/** 공극의 둘레를 따라 잰 2극 성분을 두 회전자계로 나눈 크기 */
export function shadeWaves(q = SHADE_Q) {
  const N = 48;
  const part = (dir: 1 | -1) => {
    // B(θ,t) 의 기본파: 자극의 몫을 중심각의 cos 으로 본다
    let [c, s] = [0, 0];
    for (let i = 0; i < N; i++) {
      const wt = (i * TAU) / N;
      const b = shade(wt, q);
      const [x, y] = [b.open * Math.cos(SHADE_AT.open) + b.shaded * Math.cos(SHADE_AT.shaded), b.open * Math.sin(SHADE_AT.open) + b.shaded * Math.sin(SHADE_AT.shaded)];
      c += x * Math.cos(wt) + dir * y * Math.sin(wt); s += y * Math.cos(wt) - dir * x * Math.sin(wt);
    }
    return Math.hypot(c, s) / N;
  };
  return { ccw: part(1), cw: part(-1) };
}
/** 셰이딩 코일의 전류 i 가 앞쪽(+z) 토막에서 흐르는 방향. flux 는 감은 쪽 자속의 + 방향이고 전류는 그것에 오른나사다: n × (중심에서 앞쪽 토막으로 가는 벡터) */
export const ringFront = (flux: XY): XY => ({ x: flux.y, y: -flux.x });
/** 오른쪽 극의 angle 자리에서 회전자로 들어가는 방향. 왼쪽 극의 맞은편 자리에서는 같은 방향이 회전자에서 나오는 쪽이다 */
export const inward = (angle: number): XY => ({ x: -Math.cos(angle), y: -Math.sin(angle) });
/** 회전자 가운데의 자계: 두 부분의 벡터합 */
export function shadeSum(wt: number, q = SHADE_Q): XY {
  const b = shade(wt, q), [o, s] = [inward(SHADE_AT.open), inward(SHADE_AT.shaded)];
  return { x: b.open * o.x + b.shaded * s.x, y: b.open * o.y + b.shaded * s.y };
}
