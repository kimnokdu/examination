/** 위상 wt(rad)에서의 값. 모두 그 최댓값을 1로 본 것이다. 2차 권선에는 저항 부하를 단다 */

/** 철심의 주자속. 시계 방향(1차 다리에서 위로)을 양으로 한다 */
export const coreFlux = (wt: number) => Math.sin(wt);
/** 유기기전력 e = −N dφ/dt. 양의 방향은 '자속을 양의 쪽으로 만드는 전류의 방향' */
export const inducedEmf = (wt: number) => -Math.cos(wt);
/** 1차에 건 전압(저항과 누설을 무시): v₁ = −e₁ */
export const primaryVoltage = (wt: number) => -inducedEmf(wt);
/** 여자기자력. 자속과 같은 위상이고 부하 기자력보다 훨씬 작다 */
export const MAGNETIZING = 0.15;
/** 2차 기자력 N₂i₂ (시계 방향 고리를 돕는 쪽이 양). load 는 0(무부하) 또는 1 */
export const secondaryMmf = (wt: number, load: number) => load * inducedEmf(wt);
/** 1차 기자력 N₁i₁ = 여자분 + 2차를 지우는 분 */
export const primaryMmf = (wt: number, load: number) => MAGNETIZING * coreFlux(wt) - secondaryMmf(wt, load);

/**
 * 다리에 감은 코일의 단면에서 전류가 화면 앞(+1)인지 뒤(−1)인지.
 * axis: 양의 전류가 만드는 자속의 방향(위 +1, 아래 −1), side: 다리의 오른쪽 +1, 왼쪽 −1.
 * 오른나사: 전류 방향 = 축 × 바깥 → z 성분 = −axis·side
 */
export const windingDot = (current: number, axis: 1 | -1, side: 1 | -1) => (Math.sign(current) * -axis * side) as -1 | 0 | 1;
