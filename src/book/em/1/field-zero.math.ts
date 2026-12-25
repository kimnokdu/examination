/** 왼쪽(x = 0)의 q1, 오른쪽(x = d)의 q2 [nC] 가 자리 x [m] 에 만드는 전계 [V/m]. 오른쪽이 + */
export function fieldAt(q1: number, q2: number, d: number, x: number): [number, number] {
  const one = (q: number, r: number) => (Math.abs(r) < 0.02 ? 0 : (9 * q * Math.sign(r)) / r ** 2);
  return [one(q1, x), one(q2, x - d)];
}

/** 두 전계가 지워지는 자리. 부호가 같으면 두 전하 사이, 다르면 작은 전하의 바깥 (|q1| > |q2| 일 때 오른쪽) */
export function zeroPoint(q1: number, q2: number, d: number): number {
  const k = Math.sqrt(Math.abs(q2 / q1));
  return q1 * q2 > 0 ? d / (1 + k) : d / (1 - k);
}
