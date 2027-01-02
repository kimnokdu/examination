/** 전기기기, 조명, 예비전원(KEC 234, 244)의 값 */

export type Place = 'home' | 'humid' | 'bath';
export type BathGuard = 'rcd' | 'transformer' | 'outlet';
/** 욕실처럼 몸이 젖은 곳의 누전차단기와 절연변압기(234.5의 1 라) */
export const BATH = { mA: 15, sec: 0.03, kVA: 3 };

/** 수중조명등의 절연변압기(234.14). 2차 전압에 따라 달라지는 것 */
export const POOL = { primary: 400, secondary: 150, split: 30, mA: 30 };
export const poolGuard = (v2: number): 'shield' | 'rcd' => (v2 > POOL.split ? 'rcd' : 'shield');

/** 비상용 예비전원의 자동 절환 시간 갈래(244.1.2의 4) */
export const SWITCH = [
  { name: '무순단', upTo: 0 },
  { name: '순단', upTo: 0.15 },
  { name: '단시간 차단', upTo: 0.5 },
  { name: '보통 차단', upTo: 5 },
  { name: '중간 차단', upTo: 15 },
  { name: '장시간 차단', upTo: Infinity },
] as const;
/** 절환에 걸리는 시간[초]이 드는 갈래의 차례. 0 은 끊김 없이 이어지는 것 */
export const switchClass = (sec: number) => SWITCH.findIndex((c) => sec <= c.upTo);
