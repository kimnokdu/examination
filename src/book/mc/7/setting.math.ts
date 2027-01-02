import { HEAT_TAU, LIMIT } from './protect.math';

/** 보호 협조와 되먹임 속도제어. 전류는 전동기 정격의 배수 */

/** 열로 동작하는 시간. limit 는 오래 흘러도 괜찮은 한계 전류, tau 는 열 시정수(초) */
export const heatTime = (i: number, limit: number, tau: number) => (i <= limit ? Infinity : tau * Math.log((i * i) / (i * i - limit * limit)));
export const START_CURRENT = 6;
/** 전동기가 타지 않고 견디는 한계 */
export const MOTOR = { limit: 1.3, tau: 200 } as const;
/** 배선용차단기: 전동기 정격의 2.5배, 순시는 그 10배 */
export const MCCB = { rated: 2.5, instant: 25, time: 0.02 } as const;
export const motorLimit = (i: number) => heatTime(i, MOTOR.limit, MOTOR.tau);
/** set 은 전동기 정격에 견준 열동계전기의 정정값 */
export const relay = (i: number, set: number) => heatTime(i, LIMIT * set, HEAT_TAU);
export const breakerTime = (i: number) => (i >= MCCB.instant ? MCCB.time : heatTime(i, LIMIT * MCCB.rated, HEAT_TAU));
export interface Verdict { rated: boolean; start: boolean; guard: boolean; at: number }
export function verdict(set: number, startTime: number): Verdict {
  const at = relay(START_CURRENT, set);
  // 모든 전류에서 계전기가 전동기의 한계보다 먼저 동작하는가
  let guard = LIMIT * set <= MOTOR.limit;
  for (let i = MOTOR.limit + 0.01; i < MCCB.instant; i *= 1.03) if (relay(i, set) > motorLimit(i)) guard = false;
  return { rated: LIMIT * set > 1, start: at > startTime, guard, at };
}

/* 되먹임 속도제어. 속도와 출력은 정격이 1 */
export type Loop = 'open' | 'p' | 'pi';
export const KP = 4;
export const KI = 8;
/** 부하를 모두 걸면 조작량이 그대로일 때 속도가 0.2 떨어진다 */
export const DROOP = 0.2;
export const LOAD_AT = 2;
export const SPAN = 10;
const N = 2000;
export function loop(kind: Loop, load: number): { w: number[]; u: number[] } {
  const [w, u] = [[1], [1]];
  let [x, sum] = [1, 0];
  const dt = SPAN / N;
  for (let n = 1; n <= N; n++) {
    const e = 1 - x;
    sum += e * dt;
    const out = kind === 'open' ? 1 : 1 + KP * e + (kind === 'pi' ? KI * sum : 0);
    x += (-x + out - (n * dt >= LOAD_AT ? DROOP * load : 0)) * dt;
    w.push(x); u.push(out);
  }
  return { w, u };
}
export const sample = (list: readonly number[], q: number) => list[Math.min(list.length - 1, Math.round(q * (list.length - 1)))];
/** 시간이 오래 지난 뒤의 속도 */
export const settled = (kind: Loop, load: number) => (kind === 'pi' ? 1 : 1 - (DROOP * load) / (kind === 'p' ? 1 + KP : 1));
