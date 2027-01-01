/** 반지름 a 인 원판 이중층의 축 위. x > 0 이 + 면 쪽. 전위는 M_s/ε0 를 1 로 한 값 */
export const solid = (x: number, a: number) => 2 * Math.PI * (1 - Math.abs(x) / Math.hypot(x, a));
export const axisVolt = (x: number, a: number) => (Math.sign(x) * solid(x, a)) / (4 * Math.PI);
