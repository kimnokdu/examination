import { tracking } from './motor-angle.math';

export function reluctance(t: number, degrees: number) {
  const a = tracking(t, degrees);
  // 전류 축 × 성분의 크기는 sin, 긴 축에 투영한 성분은 cos
  const projection = Math.cos(a.field - a.rotor);
  return { ...a, torque: 2 * projection * a.torque };
}
