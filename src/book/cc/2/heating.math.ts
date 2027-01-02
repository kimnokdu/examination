import { first } from './response.math';

// 열용량 60000 J/K, 시간은 분. 2분부터 추가 열손실이 생긴다.
export function room(t: number, gain: number, loss = 600) {
  const conductance = 100 + gain;
  const drop = loss / conductance * first('step', 1000 / conductance, t - 2);
  return { temperature: 20 - drop, power: 1000 + gain * drop };
}

export const targets = ['정치', '프로그램', '추종'];
// 추종의 목표는 다른 축의 움직임을 기록한 예다.
export function target(mode: number, t: number) {
  if (mode === 0) return 4;
  if (mode === 1) return 2 + Math.min(4, Math.max(0, t - 2));
  return 4 + 1.5 * Math.sin(t) + Math.sin(2.5 * t);
}

// 켜는 문턱과 끄는 문턱. 그 사이에서는 직전 상태를 유지한다.
export const ON_AT = 19;
export const OFF_AT = 21;
export const heaterNext = (temp: number, wasOn: boolean) =>
  temp <= ON_AT ? true : temp >= OFF_AT ? false : wasOn;
