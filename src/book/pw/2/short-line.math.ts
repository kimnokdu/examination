/** 2-6 단거리 송전선로의 셈. 한 상(단상 등가회로)으로 본다. θ 는 도(+ 지상, − 진상) */
export function sendingEnd(Er: number, I: number, R: number, X: number, theta: number) {
  const t = (theta * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  /** E_r 과 나란한 몫과 수직인 몫 */
  const along = I * (R * c + X * s);
  const across = I * (X * c - R * s);
  const Es = Math.hypot(Er + along, across);
  return { along, across, Es, delta: (Math.atan2(across, Er + along) * 180) / Math.PI, exact: Es - Er };
}
/** 3상 선간전압 강하의 어림 [V]: √3·I(R cosθ + X sinθ) */
export const lineDrop = (I: number, R: number, X: number, theta: number) => Math.sqrt(3) * sendingEnd(1, I, R, X, theta).along;
/** 3상 선로손실 [W] */
export const lineLoss = (I: number, R: number) => 3 * I * I * R;

export type Keep = 'same' | 'wire' | 'power';
/**
 * 수전단 전압을 n 배로 올렸을 때의 값(처음을 1 로 본다). 거리와 역률은 그대로다.
 * same: 같은 전선으로 같은 전력, wire: 같은 전력을 같은 손실률로(전선을 바꾼다), power: 같은 전선에서 같은 손실률로
 */
export function stepUp(n: number, keep: Keep) {
  const power = keep === 'power' ? n * n : 1;
  const area = keep === 'wire' ? 1 / (n * n) : 1;
  const current = power / n;
  const loss = (current * current) / area;
  return { power, area, current, loss, lossRate: loss / power, drop: current, dropRate: current / n };
}
