/** 배선설비(KEC 232)의 값. 공사의 지지점 간격, 덕트의 전선 단면적, 수용가 설비의 전압강하 */

export type Method = 'pvc' | 'metal' | 'duct' | 'cable' | 'insulator' | 'tray' | 'track' | 'mold';

/** 지지점 사이 거리의 상한[m]. null 은 KEC 가 수치를 정하지 않은 것 */
export const SPAN: Record<Method, number | null> = {
  pvc: 1.5, // 232.11.3
  metal: null,
  duct: 3, // 232.31.3
  cable: 2, // 232.51.1
  insulator: 2, // 232.56.1
  tray: null,
  track: 2, // 232.71.1
  mold: null,
};
/** 수직으로 붙일 때의 완화 값[m]: 덕트(취급자 이외 출입 불가), 케이블(사람이 접촉할 우려 없음) */
export const SPAN_VERTICAL = { duct: 6, cable: 6 };
export const SPAN_CABTYRE = 1;

/** 금속덕트에 넣는 전선 단면적(피복 포함) 합계의 상한 비율(232.31.1) */
export const FILL = { power: 0.2, control: 0.5 };
export type Use = keyof typeof FILL;
export const fillRatio = (count: number, area: number, inner: number) => (count * area) / inner;
export const maxWires = (area: number, inner: number, use: Use) => Math.floor((inner * FILL[use]) / area + 1e-9);

export type Supply = 'low' | 'high';
export type Load = 'light' | 'other';
/** 표 232.3-1 수용가 설비의 전압강하[%] */
export const DROP_BASE: Record<Supply, Record<Load, number>> = { low: { light: 3, other: 5 }, high: { light: 6, other: 8 } };
/** 100 m 를 넘는 부분은 미터당 0.005 % 늘 수 있고, 늘어나는 몫은 0.5 % 를 넘지 않는다 */
export const dropExtra = (length: number) => Math.min(0.005 * Math.max(0, length - 100), 0.5);
export const dropLimit = (supply: Supply, load: Load, length: number) => DROP_BASE[supply][load] + dropExtra(length);
