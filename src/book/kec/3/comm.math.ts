/** 3-7: 전력보안통신선의 높이(KEC 362.2의 1, 2)와 가공전선과의 간격(362.2의 4) */

/** own 전력보안 가공통신선, low 저압·고압 전선로 지지물의 첨가 통신선, extra 특고압 전선로 지지물의 첨가 통신선 */
export type Line = 'own' | 'low' | 'extra';
export type Spot = 'road' | 'rail' | 'bridge' | 'other';
export const SPOTS: readonly Spot[] = ['road', 'rail', 'bridge', 'other'];

const HEIGHT: Record<Line, Record<Spot, number>> = {
  own: { road: 5, rail: 6.5, bridge: 3, other: 3.5 },
  low: { road: 6, rail: 6.5, bridge: 3.5, other: 5 },
  extra: { road: 6, rail: 6.5, bridge: 5, other: 5 },
};
/** 단서를 갖추면 낮출 수 있는 가장 낮은 값. 조건은 곳마다 다르다 */
const EASED: Record<Line, Partial<Record<Spot, number>>> = {
  own: { road: 4.5 },
  low: { road: 5, bridge: 3, other: 3.5 },
  extra: { bridge: 4 },
};
export const height = (line: Line, spot: Spot, eased = false) => (eased ? EASED[line][spot] : undefined) ?? HEIGHT[line][spot];

/** 같은 곳의 전력선 높이(3-3의 표). 통신선의 값과 다른 칸을 가려낸다. 특고압은 35 kV 이하이고 보도교 4 m는 특고압 절연전선·케이블일 때다 */
export const powerHeight = (line: Line, spot: Spot) => {
  if (line === 'extra') return { road: 6, rail: 6.5, bridge: 4, other: 5 }[spot];
  return { road: 6, rail: 6.5, bridge: 3.5, other: 5 }[spot];
};

/** low 저압 가공전선, neutral 25 kV 이하 다중접지의 중성선, high 고압, extra 특고압, multi 25 kV 이하 다중접지 특고압 전선 */
export type Power = 'low' | 'neutral' | 'high' | 'extra' | 'multi';
const GAP: Record<Power, number> = { low: 0.6, neutral: 0.6, high: 0.6, extra: 1.2, multi: 0.75 };
/** 통신선과 가공전선의 간격 [m]. eased 는 전력선이 케이블(저압은 절연전선도)이고 통신선의 절연이 절연전선 이상일 때. 중성선에는 이 단서가 없다 */
export const gap = (power: Power, eased = false) => (eased && power !== 'neutral' ? 0.3 : GAP[power]);
