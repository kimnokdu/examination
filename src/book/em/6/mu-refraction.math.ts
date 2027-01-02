/** 1쪽(철)에서 2쪽(공기, 비투자율 1)으로 나가는 자속. 각은 법선에서 잰 도(°). ratio = μ1/μ2 */
export function out(theta1: number, ratio: number) {
  const t = (theta1 * Math.PI) / 180;
  const theta2 = (Math.atan(Math.tan(t) / ratio) * 180) / Math.PI;
  // 법선의 B 가 같으므로 B2 cosθ2 = B1 cosθ1
  const b = Math.cos(t) / Math.cos((theta2 * Math.PI) / 180);
  return { theta2, b };
}
