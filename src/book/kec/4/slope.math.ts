/** 전차선의 기울기(KEC 431.7, 표 431.7-1). upto 는 설계속도의 상한(이하) [km/h], permille 은 천분율 */
export const CLASSES = [
  { upto: 70, permille: 10 },
  { upto: 120, permille: 4 },
  { upto: 150, permille: 3 },
  { upto: 200, permille: 2 },
  { upto: 250, permille: 1 },
  { upto: 300, permille: 0 },
  { upto: 350, permille: 0 },
] as const;

/** 설계속도에 맞는 기울기. 350 km/h 를 넘는 값은 표에 없다 */
export function gradient(speed: number): number | undefined {
  return CLASSES.find((c) => speed <= c.upto)?.permille;
}
/** 지지물 간 거리 span [m] 에서 허용되는 두 지지점의 높이 차 [mm]: 천분율 × m = mm */
export const heightStep = (permille: number, span: number) => permille * span;
