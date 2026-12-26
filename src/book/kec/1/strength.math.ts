/** KEC 123: 접속부의 세기. 세기는 인장하중. 0.1 kN 단위의 정수로 셈해 경계가 흔들리지 않게 한다 */
export const BEFORE = 200; // 원래 전선 20 kN

export const lossPct = (after: number) => ((BEFORE - after) * 100) / BEFORE;
/** 20 % 이상 감소시키지 않아야 한다. 장력이 현저히 작은 곳과 연결선 접속에는 적용하지 않는다 */
export function strengthOk(after: number, slack: boolean): boolean {
  return slack || lossPct(after) < 20;
}
export const kN = (v: number) => (v / 10).toFixed(1);
