/** 콘덴서가 유전체를 끌어당기는 힘과 두 유전체의 경계면이 받는 힘의 셈. 가장자리의 휘어짐은 힘의 값에 넣지 않아도 에너지로 맞는다 */

/** 그림의 비유전율 */
export const ER = 4;
export type Supply = 'Q' | 'V';
export type Face = 'perp' | 'para';

/** 시간 막대의 자리 q(0~1)에서 들어간 비율. 끝의 5분의 1은 다 들어간 채 머문다 */
export const inserted = (q: number) => Math.min(1, q / 0.8);

const two = (v: number) => Math.round(v * 100) / 100 + 0;

/**
 * 들어간 비율 x 에서의 값. 용량은 넣기 전이 1, 에너지와 일은 넣기 전의 저장 에너지가 1,
 * 힘은 전원을 이은 때 들어가는 동안의 힘이 1이다. 힘의 식은 앞 끝이 판 사이에 있을 때의 것이고,
 * 다 들어가면(x = 1) 용량이 더 늘지 않아 힘이 0이다. 화면에서 더해 맞도록 일과 에너지는 두 자리로 맞춘다
 */
export function pull(x: number, supply: Supply) {
  const C = 1 + (ER - 1) * x;
  const V = supply === 'V' ? 1 : 1 / C;
  const F = x < 1 ? V * V : 0;
  const W = two(C * V * V);
  const dW = two(W - 1);
  // 받은 일: 힘을 길이에 대해 더한 값. 전원이 준 일은 나머지다
  const work = supply === 'V' ? dW : two(-dW);
  const source = supply === 'V' ? two(dW + work) : 0;
  return { C, V, F, W, dW, work, source };
}

/**
 * 경계면 1 m²의 힘. 1쪽(왼쪽)과 2쪽의 비유전율이 e1, e2 다. 값은 수직이면 D²/2ε₀, 평행이면 ε₀E²/2 를 1로 본 것이다.
 * left, right 는 각 쪽이 경계에 주는 힘의 크기, net 이 양이면 오른쪽(2쪽)으로 민다
 */
export function face(kind: Face, e1: number, e2: number) {
  const [left, right] = kind === 'perp' ? [two(1 / e1), two(1 / e2)] : [e1, e2];
  // 수직: 두 쪽이 제 쪽으로 당긴다. 평행: 두 쪽이 경계를 민다
  const net = two(kind === 'perp' ? right - left : left - right);
  return { left, right, net };
}

/** 힘 화살표의 길이(그림 단위). 힘에 비례하고 힘 1일 때 64다 */
export const arrowLength = (F: number) => 64 * F;
