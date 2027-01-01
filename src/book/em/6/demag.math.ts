/** 자계 방향의 축 길이를 지름으로 나눈 값 m 인 회전타원체의 감자율(자계 방향) */
export function demagFactor(m: number): number {
  if (Math.abs(m - 1) < 1e-6) return 1 / 3;
  if (m > 1) {
    const e = Math.sqrt(1 - 1 / (m * m));
    return ((1 - e * e) / e ** 3) * (Math.atanh(e) - e);
  }
  const e = Math.sqrt(1 - m * m);
  return (1 - (Math.sqrt(1 - e * e) / e) * Math.asin(e)) / (e * e);
}

/** 외부 자계 H0 를 1 로 본 속의 자계 h, 감자력 back, 자화 j(= J/μ0H0) */
export function inside(n: number, mus: number) {
  const h = 1 / (1 + n * (mus - 1));
  return { h, back: 1 - h, j: (mus - 1) * h };
}
