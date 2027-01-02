/** 전차선로의 전압(KEC 411.2, 표 411.2-1과 411.2-2). 단위 V */
export type System = 'dc750' | 'dc1500' | 'ac25' | 'ac50';
export interface Row {
  /** 최저 비영구 전압(교류에만 있다) */
  dip?: number;
  min: number;
  nominal: number;
  max: number;
  /** 최고 비영구 전압 */
  peak: number;
  /** 장기 과전압 */
  over: number;
}
export const ROWS: Record<System, Row> = {
  dc750: { min: 500, nominal: 750, max: 900, peak: 950, over: 1269 },
  dc1500: { min: 900, nominal: 1500, max: 1800, peak: 1950, over: 2538 },
  ac25: { dip: 17500, min: 19000, nominal: 25000, max: 27500, peak: 29000, over: 38746 },
  ac50: { dip: 35000, min: 38000, nominal: 50000, max: 55000, peak: 58000, over: 77492 },
};

/** 전압이 표의 어느 띠에 드는가. 'low' 는 표의 최저값보다 낮고, 'high' 는 최고 비영구 전압보다 높다 */
export type Band = 'low' | 'dip' | 'steady' | 'peak' | 'high';
export function band(system: System, v: number): Band {
  const r = ROWS[system];
  if (v < (r.dip ?? r.min)) return 'low';
  if (v < r.min) return 'dip';
  if (v <= r.max) return 'steady';
  return v <= r.peak ? 'peak' : 'high';
}
