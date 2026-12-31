/** 두 판 사이의 1차원 푸아송 방정식. x = 0 의 판이 v0, x = D 의 판이 0 V. rho 는 μC/m³ 이다 */
export const EPS0 = 8.855e-12;
/** 판 사이(m) */
export const D = 0.1;

export interface Plates { rho: number; v0: number }

/** 전위(V) */
export const potential = ({ rho, v0 }: Plates, x: number) => v0 * (1 - x / D) + ((rho * 1e-6) / (2 * EPS0)) * x * (D - x);
/** 전계(V/m). +x 쪽이 양 */
export const field = ({ rho, v0 }: Plates, x: number) => v0 / D + ((rho * 1e-6) / (2 * EPS0)) * (2 * x - D);

/**
 * 두 판의 면전하밀도(nC/m²). 겉면에서 도체 밖으로 나가는 전계에 ε₀ 를 곱한다.
 * 화면의 두 값과 공간전하 ρd 를 더하면 0 이 되게, 한쪽을 반올림하고 다른 쪽은 그 차로 낸다.
 */
export function sheets(p: Plates): [number, number] {
  const tenth = (v: number) => Math.round(v * 10) / 10;
  const near = tenth(EPS0 * field(p, 0) * 1e9);
  return [near, tenth(-(p.rho * 1e3 * D) - near)];
}
