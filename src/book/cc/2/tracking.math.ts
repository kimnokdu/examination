import { first, testInput } from './response.math';

export const inputs = ['계단', '램프', '포물선'];
export const loops = ['1/(s+1)', '1/s', '(2s+1)/s²'];
export const reference = (m: number, t: number) =>
  m === 2 ? t * t / 2 : testInput(m ? 'ramp' : 'step', t);

// 단위 부궤환. E/R은 차례로 (s+1)/(s+2), s/(s+1), s²/(s+1)².
export function errorAt(n: number, m: number, t: number) {
  const decay = Math.exp(-t);
  if (n === 2) {
    if (m === 0) return (1 - t) * decay;
    return m === 1 ? t * decay : 1 - (1 + t) * decay;
  }
  if (n === 1) {
    if (m === 0) return decay;
    return first(m === 1 ? 'step' : 'ramp', 1, t);
  }
  // (s+1)/(s+2) = (1 + s/(s+2))/2
  const rest = m === 0 ? Math.exp(-2 * t) : first(m === 1 ? 'step' : 'ramp', 0.5, t) / 2;
  return (reference(m, t) + rest) / 2;
}

// 각 루프에 양의 이득 k를 곱하고 입력의 계수를 a로 바꾼 경우
export function residual(n: number, m: number, k = 1, a = 1) {
  if (m > n) return Infinity;
  if (m < n) return 0;
  return a / (n === 0 ? 1 + k : k);
}
