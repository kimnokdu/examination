/** 2-8 장거리 송전선로의 셈. 저항과 누설을 뺀 무손실 선로, 한 상의 값이다 */
import { complex, divC, magnitude, type Complex } from '../../cc/1/complex.math';
import { LINE, OMEGA } from './two-port.math';

/** 특성임피던스 [Ω] 와 위상정수 [rad/km] */
export const Z0 = Math.sqrt(LINE.L / LINE.C);
export const BETA = OMEGA * Math.sqrt(LINE.L * LINE.C);

/**
 * 수전단에서 x [km] 떨어진 점의 전압 ÷ 송전단 전압(페이저). 선로 길이는 l,
 * 수전단 부하는 저항 Z0/k 다. k = 0 이면 무부하, k = 1 이면 고유부하.
 */
export function voltageAt(x: number, l: number, k: number): Complex {
  const at = (d: number) => complex(Math.cos(BETA * d), k * Math.sin(BETA * d));
  return divC(at(x), at(l));
}
export const size = (x: number, l: number, k: number) => magnitude(voltageAt(x, l, k));

/** 무부하에서 수전단 전압이 오른 비율 (V_r/V_s − 1). 고르게 퍼진 선로 */
export const rise = (l: number) => 1 / Math.cos(BETA * l) - 1;
/** 거리의 제곱에 비례하는 어림 */
export const riseApprox = (l: number) => (BETA * l) ** 2 / 2;
/**
 * 수전단에 분로리액터를 달았을 때의 V_r/V_s. q 는 리액터 용량 ÷ 선로 전체의 충전용량.
 * 고르게 퍼진 선로: E_s = (cos βl + q·βl·sin βl) E_r
 */
export const receiving = (l: number, q: number) => 1 / (Math.cos(BETA * l) + q * BETA * l * Math.sin(BETA * l));
/** π회로로 본 수전단: 뒤 절반의 콘덴서 전류에서 리액터 전류를 뺀 것만 X 를 지난다. drop = jX·I 의 크기 ÷ E_r */
export function lumped(l: number, q: number) {
  const t2 = (BETA * l) ** 2;
  const cap = t2 / 2;
  const reactor = t2 * q;
  return { cap, reactor, drop: cap - reactor, ratio: 1 / (1 - (cap - reactor)) };
}

/** 고유송전용량 [MW]. V 는 선간전압 [kV] */
export const naturalPower = (kv: number, z0: number) => (kv * kv) / z0;

/** 자기여자 그림의 발전기: 동기리액턴스 1 pu, 잔류전압 2 %, 0.7 pu 에서부터 포화해 1.35 pu 를 넘지 않는다(보기 위해 정한 곡선) */
export const GEN = { residual: 0.02, knee: 0.7, limit: 1.35 };
/** 진상전류 i [pu] 가 n 대에 나뉘어 흐를 때의 단자전압 [pu] */
export function genVoltage(i: number, n: number) {
  const u = i / n;
  const { residual, knee, limit } = GEN;
  const main = u <= knee ? u : knee + (limit - knee) * Math.tanh((u - knee) / (limit - knee));
  return residual + main;
}
/** 선로(와 분로리액터)가 남기는 진상 용량 qNet [pu] 로 발전기가 자리 잡는 전압과 전류. qNet ≤ 0 이면 잔류전압에 머문다 */
export function operating(qNet: number, n: number) {
  if (qNet <= 0) return { v: GEN.residual, i: 0 };
  let [lo, hi] = [0, 2 * qNet + 1];
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (genVoltage(mid, n) * qNet > mid) lo = mid; else hi = mid;
  }
  return { v: lo / qNet, i: lo };
}
/** 잔류전압에서 시작해 전압이 전류를, 전류가 다시 전압을 키우는 차례 */
export function climb(qNet: number, n: number, times = 40) {
  const pts: { i: number; v: number }[] = [{ i: 0, v: GEN.residual }];
  if (qNet <= 0) return pts;
  let v = GEN.residual;
  for (let k = 0; k < times; k++) {
    const i = v * qNet;
    pts.push({ i, v });
    v = genVoltage(i, n);
    pts.push({ i, v });
  }
  return pts;
}
