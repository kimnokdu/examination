import { RAD, TAU } from './sync-machine.math';
import { size, split } from './sync-parallel.math';

export const period = 8;
export function tracking(t: number, degrees: number) {
  const field = t * TAU / period;
  const rotor = field - degrees * RAD;
  // 회전자 축 × 회전자계의 z 성분
  const torque = Math.cos(rotor) * Math.sin(field) - Math.sin(rotor) * Math.cos(field);
  return { field, rotor, torque };
}

// 발전기에서 나오는 전류를 뒤집으면 전동기로 들어가는 전류다.
export function motorCurrent(load: number, excitation: number) {
  const [unit] = split(-load, excitation);
  return { current: size(unit.i), pf: -unit.pf, lag: -unit.q };
}
