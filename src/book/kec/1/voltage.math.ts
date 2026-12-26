import { voltageClassOf, type VoltageClass } from '../../../visuals/math/kec';

export type Kind = 'ac' | 'dc';
/** KEC 111.1: 저압의 윗값 [V] */
export const LOW = { ac: 1000, dc: 1500 } as const;
/** 고압의 윗값 [V]. 교류와 직류가 같다 */
export const HIGH = 7000;
/** 막대가 서는 전압 [V]. 경계값과 바로 위아래를 넣는다 */
export const VOLTS = [100, 220, 380, 600, 750, 999, 1000, 1001, 1200, 1499, 1500, 1501, 3300, 6600, 6999, 7000, 7001, 13200, 22900] as const;

/** 위에서부터 묻는 두 물음과 그 답 */
export function judge(kind: Kind, volts: number): { cls: VoltageClass; over7: boolean; overLow: boolean } {
  return { cls: voltageClassOf(kind, volts), over7: volts > HIGH, overLow: volts > LOW[kind] };
}

/** 세 칸(저압, 고압, 특고압)을 같은 너비로 그린 눈금에서의 자리(0~3). 칸 안에서는 전압에 비례한다. 경계값은 아래 칸의 오른쪽 끝이다 */
export function place(kind: Kind, volts: number): number {
  const edges = [0, LOW[kind], HIGH, 30000];
  const i = volts <= edges[1] ? 0 : volts <= edges[2] ? 1 : 2;
  return i + Math.min(1, (volts - edges[i]) / (edges[i + 1] - edges[i]));
}

/** 1500 → '1.5 kV', 999 → '999 V' */
export const volt = (v: number) => (v < 1000 ? `${v} V` : `${v / 1000} kV`);
