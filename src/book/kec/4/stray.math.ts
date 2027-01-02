/** 직류 급전에서 레일을 벗어난 누설전류의 길과 전기부식의 셈. 전류는 보기 값 [A] */
export const TRAIN = 1000;
export const LEAK = 50;
/** 레일로 돌아가는 전류 */
export const RAIL = TRAIN - LEAK;

/** 패러데이의 법칙: 철이 2가 이온으로 녹아 나갈 때, 전류 amps [A] 가 years 년 흐르면 잃는 질량 [kg] */
export function ironLoss(amps: number, years: number): number {
  const FARADAY = 96485;
  const MOLAR = 55.845; // g/mol
  return ((MOLAR / (2 * FARADAY)) * amps * years * 3.156e7) / 1000;
}
