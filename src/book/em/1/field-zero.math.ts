/** 전하에서 이 거리 안이면 전계의 세기를 정할 수 없다고 본다 [m] */
export const NEAR = 0.05;

/** 왼쪽(x = 0)의 q1, 오른쪽(x = d)의 q2 [nC] 가 자리 x [m] 에 만드는 전계 [V/m]. 오른쪽이 +. 전하 자리에서는 NaN */
export function fieldAt(q1: number, q2: number, d: number, x: number): [number, number] {
  const one = (q: number, r: number) => (Math.abs(r) < NEAR ? NaN : (9 * q * Math.sign(r)) / r ** 2);
  return [one(q1, x), one(q2, x - d)];
}

/** 두 전계가 지워지는 자리. 부호가 같으면 두 전하 사이, 다르면 작은 전하의 바깥 (|q1| > |q2| 일 때 오른쪽) */
export function zeroPoint(q1: number, q2: number, d: number): number {
  const k = Math.sqrt(Math.abs(q2 / q1));
  return q1 * q2 > 0 ? d / (1 + k) : d / (1 - k);
}

/** 막대를 0점 가까이(0.03 m 안)로 가져오면 0점에 붙인다. 0점에서 떠날 때는 붙이지 않는다(자판의 화살표로도 벗어날 수 있게) */
export const snap = (v: number, prev: number, zero: number) => {
  // 벗어남은 자판의 한 눈금만 허용한다. 손가락으로 끌 때 조금 흔들려도 붙임이 풀리지 않게
  const step = prev === zero && Math.abs(v - Math.round(zero * 100) / 100) <= 0.0101;
  return !step && Math.abs(v - zero) < 0.03 ? zero : v;
};

const round = (e: number) => Math.round(e * 100) / 100;

/**
 * 재는 점이 x 일 때 화면에 적는 수. 0점과 0.005 m 안이면 0점으로 본다.
 * 합은 반올림한 두 수를 더해 적힌 수끼리 맞게 한다.
 */
export function readout(q1: number, q2: number, d: number, x: number) {
  const zero = zeroPoint(q1, q2, d);
  const found = Math.abs(x - zero) < 0.005;
  const at = found ? zero : x;
  const [e1, e2] = fieldAt(q1, q2, d, at);
  return { at, found, e1, e2, sum: found ? 0 : round(round(e1) + round(e2)) };
}

/**
 * 0점이 아닌 자리에서 다음에 할 말. 부호가 다르면 바깥에서만 두 전계가 반대쪽이므로 그때는 두 크기를 견주어
 * 작은 전하에서 멀어질지(farther), 가까워질지(closer), 이쪽에는 0점이 없는지(none)를 가른다.
 */
export function hint(q1: number, q2: number, d: number, x: number): 'opposed' | 'aligned' | 'farther' | 'closer' | 'none' {
  const [e1, e2] = fieldAt(q1, q2, d, x);
  const between = x > 0 && x < d;
  if (q1 * q2 > 0) return between ? 'opposed' : 'aligned';
  if (between) return 'aligned';
  if (x < 0) return 'none'; // 큰 전하 쪽 바깥: 큰 전하가 늘 더 세다
  return Math.abs(e2) > Math.abs(e1) ? 'farther' : 'closer';
}
