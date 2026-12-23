const RAD = Math.PI / 180;

/** 유전체 경계의 굴절각(도, 법선 기준): tanθ₂ = tanθ₁·ε₂/ε₁ */
export function refractionAngle(theta1: number, eps1: number, eps2: number): number {
  if (theta1 <= 0) return 0;
  if (theta1 >= 90) return 90;
  return Math.atan((Math.tan(theta1 * RAD) * eps2) / eps1) / RAD;
}

/** |E₂|/|E₁|: 접선 성분은 그대로, 법선 성분은 ε₁/ε₂ 배 */
export const refractedFieldRatio = (theta1: number, eps1: number, eps2: number): number =>
  Math.hypot(Math.sin(theta1 * RAD), (Math.cos(theta1 * RAD) * eps1) / eps2);

/** 원형 코일 축 위(중심에서 x [m])의 자계 [AT/m]. x = 0 이면 NI/(2a) */
export const loopAxisField = (N: number, I: number, a: number, x = 0): number => (N * I * a * a) / (2 * (a * a + x * x) ** 1.5);

export const mutualInductance = (L1: number, L2: number, k: number): number => k * Math.sqrt(L1 * L2);

/** 직렬 합성 인덕턴스: 가동 +2M, 차동 −2M */
export const seriesInductance = (L1: number, L2: number, M: number, aiding: boolean): number => L1 + L2 + (aiding ? 2 : -2) * M;

/** 주파수를 n 배로 했을 때 표피 두께의 배율 */
export const skinDepthRatio = (n: number): number => 1 / Math.sqrt(n);

/** 무손실 매질의 전파속도 [m/s] */
export const waveSpeed = (eps: number, mu: number): number => 3e8 / Math.sqrt(eps * mu);
/** 무손실 매질의 고유임피던스를 π 로 나눈 값(120 이면 120π Ω) */
export const waveImpedancePi = (eps: number, mu: number): number => 120 * Math.sqrt(mu / eps);

/** 무한 직선 전하(λ [10⁻⁸ C/m])에서 r [m] 떨어진 점의 전계 [V/m]: 2 × 9×10⁹ × λ/r */
export const lineChargeField = (lambda8: number, r: number): number => (180 * lambda8) / r;

/** 대전된 도체구의 중심에서 r(반지름의 배수)만큼 떨어진 점의 전계와 전위. 표면의 값이 1 */
export const sphereField = (r: number): number => (r < 1 ? 0 : 1 / (r * r));
export const spherePotential = (r: number): number => 1 / Math.max(r, 1);

/** 콘덴서(C [μF])를 V [V] 로 충전했을 때의 전하 [μC] 와 정전에너지 [J] */
export const capacitorCharge = (C: number, V: number): number => C * V;
export const capacitorEnergy = (C: number, V: number): number => (C * V * V) / 2 / 1e6;
