/** 임피던스 환산. a 는 권수비 N₁/N₂ */
export const referToPrimary = (z2: number, a: number) => a * a * z2;
export const referToSecondary = (z1: number, a: number) => z1 / (a * a);

/** 그림의 변압기: 2차 단자 200 V 에 저항 부하 4 Ω, 여자전류는 무시 */
export const SAMPLE = { a: 10, r1: 3, x1: 5, r2: 0.03, x2: 0.05, load: 4, v2: 200 };

export type View = 'real' | 'primary' | 'secondary';

/** 그 보기에서 회로에 적는 값. v1·i 는 [왼쪽 고리(전원 쪽), 오른쪽 고리(부하 쪽)] */
export function circuitValues(view: View) {
  const { a, r1, x1, r2, x2, load, v2 } = SAMPLE;
  const i2 = v2 / load;
  const i1 = i2 / a;
  const v1 = Math.hypot(a * v2 + i1 * (r1 + referToPrimary(r2, a)), i1 * (x1 + referToPrimary(x2, a)));
  const up = view === 'primary';
  const down = view === 'secondary';
  return {
    v1: down ? v1 / a : v1,
    r1: down ? referToSecondary(r1, a) : r1,
    x1: down ? referToSecondary(x1, a) : x1,
    r2: up ? referToPrimary(r2, a) : r2,
    x2: up ? referToPrimary(x2, a) : x2,
    load: up ? referToPrimary(load, a) : load,
    i1: down ? i2 : i1,
    i2: up ? i1 : i2,
  };
}

/** 두 저항의 동손. 어느 쪽으로 환산해도 같다 */
export function copperLoss(view: View): [number, number] {
  const v = circuitValues(view);
  return [v.i1 ** 2 * v.r1, v.i2 ** 2 * v.r2];
}
