/** 4-4: 승압기, 전압조정, 손실 */

/** 승압기(단권). 1차 권선 e1 에 E1 을 걸어 e2 를 직렬로 더한다 */
export function booster(E1: number, e1: number, e2: number, I2: number) {
  const E2 = E1 * (1 + e2 / e1);
  return { E2, self: (e2 * E1 * I2) / e1 / 1000, load: (E2 * I2) / 1000 };
}
/** 그림의 승압기: 6600/… V 승압, 1차 전압이 정격일 때 */
export const PRIMARY = 6600;

export type Method = 'none' | 'send' | 'booster' | 'capacitor';
/** 그림의 배전선(예의 값, % 단위): 송전단 102 %, 부하를 고르게 둔 선로가 가득 찰 때의 저항 몫과 리액턴스 몫 */
export const FEEDER = { send: 102, r: 8, x: 8, raise: 4, boost: 5, cap: 6, first: 0.1, low: 95, high: 105 } as const;
/**
 * 송전단에서 x(0~1) 자리의 전압 [%]. load 는 부하의 비율(1 이 최대).
 * 고르게 퍼진 부하는 강하가 (x − x²/2) 꼴이고, 말단 콘덴서의 진상전류는 선로 전체의 리액턴스를 지난다
 */
export function feederVoltage(x: number, load: number, method: Method): number {
  const f = FEEDER;
  const drop = load * (f.r + f.x) * (x - (x * x) / 2);
  const lift = method === 'send' ? f.raise : method === 'booster' && x > 0.5 ? f.boost : method === 'capacitor' ? f.cap * x : 0;
  return f.send - drop + lift;
}
/** 하루의 부하 비율: 3시에 가장 가볍고(0.25) 15시에 가장 무겁다(1) */
export const loadAt = (hour: number) => 0.625 - 0.375 * Math.cos((2 * Math.PI * (hour - 3)) / 24);
/** 첫 집(x = first)부터 끝까지를 화면에 적는 자릿수(0.1 %)로 보아 판정한다 */
export function judge(load: number, method: Method): 'high' | 'low' | 'ok' {
  const f = FEEDER;
  const all = Array.from({ length: 101 }, (_, k) => Number(feederVoltage(f.first + ((1 - f.first) * k) / 100, load, method).toFixed(1)));
  return Math.max(...all) > f.high ? 'high' : Math.min(...all) < f.low ? 'low' : 'ok';
}
