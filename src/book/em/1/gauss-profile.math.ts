/** 반지름 a 인 대전체 안팎의 전계. x 는 중심(축)에서의 거리를 a 로 나눈 값 */
export type Body = 'metal' | 'ball' | 'rod';

/** 반지름 x 인 가우스면이 감싼 전하의 비율 */
export function enclosed(body: Body, x: number): number {
  if (x >= 1) return 1;
  return body === 'metal' ? 0 : body === 'ball' ? x ** 3 : x ** 2;
}
/** 가우스면의 넓이를 겉면의 넓이로 나눈 값 */
export const area = (body: Body, x: number) => (body === 'rod' ? x : x * x);
/** 겉면의 전계를 1 로 한 전계 = 감싼 전하 ÷ 넓이. 도체의 겉면(x = 1)은 바깥값을 쓴다 */
export const field = (body: Body, x: number) => (x === 0 ? 0 : enclosed(body, x) / area(body, x));
