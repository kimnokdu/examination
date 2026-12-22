/** 전원 내부 임피던스 R + jX 에 부하 R_L + jX_L 을 달았을 때 P/P_max. r = R_L/R, xs = (X + X_L)/R */
export const loadPowerRatio = (r: number, xs: number): number => (4 * r) / ((1 + r) ** 2 + xs * xs);

/** 리액턴스가 xs 만큼 남아 있을 때 전력이 최대가 되는 r */
export const bestLoadRatio = (xs: number): number => Math.hypot(1, xs);

export function twoWattmeter(w1: number, w2: number): { P: number; Q: number; S: number; pf: number } {
  const P = w1 + w2;
  const Q = Math.sqrt(3) * (w1 - w2);
  const S = Math.hypot(P, Q);
  return { P, Q, S, pf: S === 0 ? 0 : P / S };
}

/** a상 1선 지락(고장 임피던스 0) */
export function lineGroundFault(z0: number, z1: number, z2: number, E = 1): { i0: number; ig: number } {
  const i0 = E / (z0 + z1 + z2);
  return { i0, ig: 3 * i0 };
}

/** 상수 이득의 폐루프 값. 정궤환에서 GH ≥ 1 이면 발산하므로 null */
export function closedLoopGain(G: number, H: number, positive = false): number | null {
  if (!positive) return G / (1 + G * H);
  return G * H >= 1 - 1e-9 ? null : G / (1 - G * H);
}
