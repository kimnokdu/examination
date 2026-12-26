/** 3상 배전선 한 줄과 끝의 지상 부하. 수전단 선간전압 V 는 그대로라고 본다 */
export const LINE = { v: 6000, r: 1, x: 1.5, p: 600_000, pf: 0.6 } as const;

/** 콘덴서 qc [kvar] 를 부하에 병렬로 달았을 때 */
export function compensated(qc: number) {
  const { v, r, x, p, pf } = LINE;
  const q = p * Math.tan(Math.acos(pf)) - qc * 1000;
  const s = Math.hypot(p, q);
  return {
    q, s,
    pf: p / s,
    i: s / (Math.sqrt(3) * v),
    /** √3 I (R cosθ + X sinθ) = (PR + QX)/V */
    drop: (p * r + q * x) / v,
    /** 3I²R = (P² + Q²)R/V² */
    loss: ((p * p + q * q) * r) / (v * v),
  };
}
