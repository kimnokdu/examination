/**
 * 부하가 선로에 퍼진 모양. x 는 송전단에서 잰 거리(전체를 1), 부하의 전류 합도 1 이다.
 * current(x) 는 x 를 지나는 전류, density(x) 는 1 만큼의 길이에 붙은 부하 전류다.
 */
export type Shape = 'end' | 'even' | 'near' | 'far';
export const SHAPES: readonly Shape[] = ['end', 'even', 'near', 'far'];

export const current = (s: Shape, x: number) => ({ end: 1, even: 1 - x, near: (1 - x) ** 2, far: 1 - x * x })[s];
export const density = (s: Shape, x: number) => ({ end: 0, even: 1, near: 2 * (1 - x), far: 2 * x })[s];

/** 송전단에서 x 까지 쌓인 전압강하와 손실. 같은 전류가 모두 끝에 모인 선로의 전체를 1 로 본다 */
export function upTo(s: Shape, x: number) {
  const n = 2000;
  let [drop, loss] = [0, 0];
  for (let k = 0; k < n; k++) {
    const i = current(s, ((k + 0.5) / n) * x);
    drop += (i * x) / n;
    loss += (i * i * x) / n;
  }
  return { drop, loss };
}
