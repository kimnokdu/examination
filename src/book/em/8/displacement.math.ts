/** 콘덴서에 드나드는 전류와 극판 사이의 변위전류. 전류의 양의 방향은 위(+y), 거리는 극판의 반지름 a 에 견준 배수 */
import { cross, type Vec } from '../5/current.math';

/** 시계의 한 바퀴를 q(0~1)로 센 때의 전선의 전류. 가장 클 때가 1 */
export const current = (q: number) => Math.cos(2 * Math.PI * q);
/** 그때 아래 극판에 쌓인 전하(전류를 더한 값). 극판 사이의 위쪽 전속밀도도 여기에 비례한다. 가장 클 때가 1 */
export const charge = (q: number) => Math.sin(2 * Math.PI * q);

export type Place = 'wire' | 'gap';
/** 반지름 r 인 길이 감싼 전류의 몫. 전선 둘레에서는 모두, 극판 사이에서는 넓이만큼(가장자리에서 퍼지는 것은 뺐다) */
export const enclosed = (place: Place, r: number) => (place === 'wire' || r >= 1 ? 1 : r * r);
/** 그 길 위의 자계. 극판 가장자리(r = 1)에서 1 */
export const ringField = (place: Place, r: number) => enclosed(place, r) / r;
/** 위로 흐르는 전류 둘레의 자계의 방향 */
export const ringWay = (at: Vec): Vec => { const c = cross([0, 1, 0], [at[0], 0, at[2]]); const n = Math.hypot(...c); return [c[0] / n, c[1] / n, c[2] / n]; };

/** 그림 3의 재료: 도전율 [S/m] 과 비유전율 */
export const STUFF = { sigma: 1e-3, eps: 9 };
const EPS0 = 1 / (4 * Math.PI * 9e9);
/** 주파수 f [Hz] 에서 변위전류밀도가 전도전류밀도의 몇 배인가: ωε/σ */
export const ratio = (f: number, sigma = STUFF.sigma, eps = STUFF.eps) => (2 * Math.PI * f * eps * EPS0) / sigma;
/** 전계를 cos θ 라고 할 때 두 전류밀도의 순시값(전도전류의 최댓값이 1) */
export const conduct = (deg: number) => Math.cos((deg * Math.PI) / 180);
export const displace = (deg: number, k: number) => -k * Math.sin((deg * Math.PI) / 180);
