type P3 = [number, number, number];
/** 오른쪽 코일의 끝: 왼쪽 끝 C, 오른쪽 끝 D. 왼쪽 코일의 끝은 차례로 A, B 다 */
export type End = 'C' | 'D';

const [R, LEN, TURNS, PER] = [0.65, 1.5, 3, 48];
export const COIL = { r: R, len: LEN, turns: TURNS, half: 1.35, top: 1.15 };

/** 왼쪽 끝에서 오른쪽 끝으로 따라간 철사의 길. 두 끝은 위에 있다 */
export function winding(center: number, reverse: boolean): P3[] {
  const n = TURNS * PER;
  return Array.from({ length: n + 1 }, (_, i): P3 => {
    const a = ((2 * Math.PI * i) / PER) * (reverse ? -1 : 1);
    return [center + LEN * (i / n - 0.5), R * Math.cos(a), R * Math.sin(a)];
  });
}
/** 전류가 지나는 차례로 늘어놓은 길. fromRight 면 오른쪽 끝으로 들어간다 */
export const currentPath = (center: number, reverse: boolean, fromRight: boolean) =>
  fromRight ? winding(center, reverse).reverse() : winding(center, reverse);

/** 전류가 축 둘레를 도는 쪽에서 오른손 법칙으로 얻은 자속의 방향. +x 면 1, −x 면 −1. 토막마다 r × dl 의 x 성분을 더한다 */
export function fluxSign(path: readonly P3[]): 1 | -1 {
  let s = 0;
  for (let i = 1; i < path.length; i++) {
    const [[, y0, z0], [, y1, z1]] = [path[i - 1], path[i]];
    s += y0 * z1 - z0 * y1;
  }
  return s > 0 ? 1 : -1;
}
const leftSign = () => fluxSign(currentPath(-COIL.half, false, false));
/** 왼쪽 코일의 점을 A 에 찍었을 때 오른쪽 코일의 점. 들어간 전류가 왼쪽 코일과 같은 쪽 자속을 만드는 끝이다 */
export const dotEnd = (reverse: boolean): End => (fluxSign(currentPath(COIL.half, reverse, false)) === leftSign() ? 'C' : 'D');
/** i₁ 은 A 로, i₂ 는 enter 로 들어갈 때 두 자속의 방향 */
export const fluxes = (reverse: boolean, enter: End) => ({
  left: leftSign(),
  right: fluxSign(currentPath(COIL.half, reverse, enter === 'D')),
});

export const seriesH = (m: number, aid: boolean) => 13 + (aid ? 2 : -2) * m;
export const parallelH = (aid: boolean) => 27 / (aid ? 7 : 19);

/** 권선 저항이 없을 때 1차에서 본 임피던스. 모두 Ω. 부하는 순저항 */
export function inputZ(x1: number, x2: number, k: number, load: number) {
  const xm2 = k * k * x1 * x2;
  const d = load * load + x2 * x2;
  return { re: (xm2 * load) / d, im: x1 - (xm2 * x2) / d };
}
