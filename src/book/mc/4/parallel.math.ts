/** 변압기의 병렬운전. 용량은 [kVA], z 는 자기 용량을 기준으로 한 %임피던스 */
export interface Unit { p: number; z: number }

/** 부하 분담: 용량에 비례하고 %임피던스에 반비례한다(저항과 리액턴스의 비가 같을 때) */
export function share(total: number, a: Unit, b: Unit): [number, number] {
  const [ga, gb] = [a.p / a.z, b.p / b.z];
  return [(total * ga) / (ga + gb), (total * gb) / (ga + gb)];
}
/** 어느 쪽도 정격을 넘지 않는 가장 큰 합성 부하 */
export const maxLoad = (a: Unit, b: Unit) => Math.min(a.z, b.z) * (a.p / a.z + b.p / b.z);

export type Case = 'same' | 'ratio' | 'polarity' | 'shift';
/** 2차 기전력의 크기(1호기를 1)와 위상(도) */
export const SECOND: Record<Case, { k: number; deg: number }> = {
  same: { k: 1, deg: 0 }, ratio: { k: 0.95, deg: 0 }, polarity: { k: 1, deg: 180 }, shift: { k: 1, deg: -30 },
};
const rad = (d: number) => (d * Math.PI) / 180;
export const emfA = (wt: number) => Math.sin(wt);
export const emfB = (c: Case) => (wt: number) => SECOND[c].k * Math.sin(wt + rad(SECOND[c].deg));
/** 두 기전력의 차(페이저)의 크기 */
export function gap(c: Case) {
  const { k, deg } = SECOND[c];
  return Math.hypot(1 - k * Math.cos(rad(deg)), k * Math.sin(rad(deg)));
}
/** 순환전류 ÷ 정격전류. 용량과 %임피던스(z)가 같은 두 대 */
export const circulating = (c: Case, z = 5) => gap(c) / ((2 * z) / 100);
/** 순환전류의 위상: 차전압보다 90° 늦다(임피던스를 리액턴스로 본다) */
export function currentAt(c: Case, wt: number) {
  const { k, deg } = SECOND[c];
  const [x, y] = [1 - k * Math.cos(rad(deg)), -k * Math.sin(rad(deg))];
  return gap(c) < 1e-9 ? 0 : Math.sin(wt + Math.atan2(y, x) - Math.PI / 2);
}
