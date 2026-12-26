import { bundleRadius } from '../../../visuals/math/pw';

/** 2-5 코로나의 셈. 전압은 상전압(대지전압)의 실효값 [kV], 길이는 cm */

/** 공기의 절연파괴 전위경도(교류 실효값) [kV/cm]. 평등 전계의 직류 값 약 30 */
export const G_AC = 21.1;
/** 상대공기밀도: 기압 b [mmHg], 기온 t [℃] */
export const density = (b: number, t: number) => (0.386 * b) / (273 + t);
/** 임계전압(상전압) [kV]. d 는 전선의 지름, D 는 선간거리(cm) */
export const onset = (m0: number, m1: number, delta: number, d: number, D: number) => 24.3 * m0 * m1 * delta * d * Math.log10(D / (d / 2));
/** 피크의 코로나 손실식 [kW/km/선]. E 는 대지전압, E0 는 임계전압 [kV] */
export const peekLoss = (f: number, delta: number, d: number, D: number, E: number, E0: number) =>
  E <= E0 ? 0 : (241 / delta) * (f + 25) * Math.sqrt(d / (2 * D)) * (E - E0) ** 2 * 1e-5;

/** 그림에 쓰는 선로: 소도체 반지름 1.5 cm, 간격 40 cm, 등가선간거리 8 m */
export const R = 1.5;
export const S = 40;
export const D = 800;
export type Count = 1 | 2 | 4;

/** 소도체의 가운데(cm). 2도체는 가로, 4도체는 정사각형 */
export const centers = (n: Count, s = S): [number, number][] =>
  n === 1 ? [[0, 0]] : n === 2 ? [[-s / 2, 0], [s / 2, 0]] : [[s / 2, s / 2], [-s / 2, s / 2], [-s / 2, -s / 2], [s / 2, -s / 2]];

/** 소도체 겉면의 평균 전계 [kV/cm]: E = V/(n·r·ln(D/r_e)) */
export const meanField = (n: Count, V: number, r = R, s = S, Dm = D) => V / (n * r * Math.log(Dm / (n === 1 ? r : bundleRadius(n, r, s))));

/**
 * i 번째 소도체의 겉면에서 각 a(라디안)인 곳의 전계 [kV/cm]. 겉면에 수직이다.
 * 제 전하의 전계(평균값)에, 다른 소도체가 만드는 전계 때문에 생기는 2·E_바깥·n 을 더한다(도체 원기둥이 고른 전계에 놓인 꼴의 어림).
 */
export function surfaceField(n: Count, V: number, i: number, a: number, r = R, s = S, Dm = D): number {
  const mean = meanField(n, V, r, s, Dm);
  const at = centers(n, s);
  let [x, y] = [0, 0];
  at.forEach(([cx, cy], j) => {
    if (j === i) return;
    const [dx, dy] = [at[i][0] - cx, at[i][1] - cy];
    const d2 = dx * dx + dy * dy;
    x += (mean * r * dx) / d2;
    y += (mean * r * dy) / d2;
  });
  return mean + 2 * (x * Math.cos(a) + y * Math.sin(a));
}

/** 겉면에서 가장 센 전계 [kV/cm] */
export const maxField = (n: Count, V: number, r = R, s = S, Dm = D) => meanField(n, V, r, s, Dm) * (1 + ((2 * r) / s) * (n - 1) * Math.sin(Math.PI / n));
