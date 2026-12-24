import { isFocus } from '../types';

export const rad = (d: number) => (d * Math.PI) / 180;

/** 수학 각도(반시계, x축 기준)를 SVG 좌표로 변환 */
export const polar = (ox: number, oy: number, r: number, deg: number): [number, number] => [
  ox + r * Math.cos(rad(deg)),
  oy - r * Math.sin(rad(deg)),
];

/** a1 → a2(수학 각도) 호 경로 */
export function arcPath(ox: number, oy: number, r: number, a1: number, a2: number): string {
  const [x1, y1] = polar(ox, oy, r, a1);
  const [x2, y2] = polar(ox, oy, r, a2);
  const d = a2 - a1;
  return `M${x1} ${y1} A${r} ${r} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d < 0 ? 1 : 0} ${x2} ${y2}`;
}

/** focus 대상이면 강조색·더 굵은 선, 아니면 주어진 기본 색·굵기 */
export function emph(focus: string[] | undefined, key: string, base = 'currentColor', baseWidth = 2) {
  return isFocus(focus, key)
    ? { color: 'var(--accent)', width: Math.max(3.5, baseWidth + 1.5) }
    : { color: base, width: baseWidth };
}

/** emph 와 같지만 색은 그대로 둔다: 빨강(위험·틀린 값)과 초록(정상·맞는 값)처럼 색에 뜻이 있는 곳에 쓴다 */
export function emphKeep(focus: string[] | undefined, key: string, base: string, baseWidth = 2) {
  return { color: base, width: emph(focus, key, base, baseWidth).width };
}

/** 숫자 앞의 하이픈을 빼기 부호로 */
export const minus = (v: number | string) => String(v).replace('-', '−');
export const f1 = (v: number) => v.toFixed(1);
export const f2 = (v: number) => v.toFixed(2);
