import { MathUtils, type PerspectiveCamera } from 'three';
import type { View } from './types';

/** 보는 자리의 수치. 카메라가 옮겨 가는 동안에도 하나씩 섞을 수 있게 편다 */
export interface Eye { az: number; el: number; dist: number; x: number; y: number; z: number }
export const eyeOf = (v: View): Eye => ({ az: v.az, el: v.el, dist: v.dist, x: v.target?.[0] ?? 0, y: v.target?.[1] ?? 0, z: v.target?.[2] ?? 0 });

const FOV = 28;
const rad = MathUtils.degToRad;

/** 카메라를 보는 자리에 놓는다. 세로로 긴 화면에서도 좌우가 잘리지 않게 짧은 쪽을 기준으로 화각을 정한다 */
export function aim(camera: PerspectiveCamera, e: Eye, aspect: number): void {
  const [az, el] = [rad(e.az), rad(e.el)];
  camera.aspect = aspect;
  camera.fov = aspect >= 1 ? FOV : MathUtils.radToDeg(2 * Math.atan(Math.tan(rad(FOV) / 2) / aspect));
  camera.position.set(e.x + e.dist * Math.cos(el) * Math.sin(az), e.y + e.dist * Math.sin(el), e.z + e.dist * Math.cos(el) * Math.cos(az));
  camera.lookAt(e.x, e.y, e.z);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
