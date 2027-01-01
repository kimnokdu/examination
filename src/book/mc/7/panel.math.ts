/** 전동기 제어반: 고장마다 누가 일하는가. q 는 한 장면의 진행(0~1), 전류는 정격의 배수 */
export type Trouble = 'none' | 'over' | 'short' | 'phase' | 'outage';
export const START = 0.08;
export const EVENT = 0.42;
export const RETURN = 0.62;
export const STOP = 0.8;
/** 열동계전기가 동작하는 열(정격으로 오래 돌 때가 1)과 열 시정수(q 의 단위) */
export const TRIP_HEAT = 1.15 ** 2;
const TAU = 1.7;
/** 차단기가 단락을 끊는 데 걸리는 진행 */
const BREAK = 0.03;
/** 결상 때 남은 두 선의 전류. 같은 출력이면 √3 배가 넘는다 */
export const TWO_LINE = 1.9;
export const SHORT = 50;
export interface Panel {
  /** 전원 전압이 있는가, 차단기·접촉기·열동계전기 b접점이 닫혀 있는가 */
  supply: boolean; mccb: boolean; mc: boolean; thr: boolean;
  /** 누르고 있는 단추 */
  on: boolean; off: boolean;
  /** a, b, c상의 전류와 바이메탈의 열, 전동기의 속도(정격이 1) */
  i: [number, number, number]; heat: number; speed: number;
}
const STEPS = 1000;
function run(trouble: Trouble): Panel[] {
  const out: Panel[] = [];
  let [mccb, mc, thr, heat, speed] = [true, false, true, 0, 0];
  for (let n = 0; n <= STEPS; n++) {
    const q = n / STEPS;
    const after = q >= EVENT;
    const on = q >= START && q < START + 0.05;
    const off = trouble === 'none' && q >= STOP && q < STOP + 0.05;
    const supply = !(trouble === 'outage' && after && q < RETURN);
    if (trouble === 'short' && q >= EVENT + BREAK) mccb = false;
    if (heat >= TRIP_HEAT) thr = false;
    // 조작회로의 전원은 차단기 아래에서 딴다
    mc = supply && mccb && thr && !off && (on || mc);
    const live = supply && mccb && mc;
    let i: Panel['i'] = [0, 0, 0];
    if (live) {
      const load = trouble === 'over' && after ? 1.6 : 1;
      const run1 = 1 + 5 * Math.max(0, 1 - (speed / 0.97) ** 6);
      const each = speed < 0.9 ? run1 : load;
      i = trouble === 'short' && after ? [SHORT, SHORT, SHORT] : trouble === 'phase' && after ? [0, TWO_LINE, TWO_LINE] : [each, each, each];
    }
    out.push({ supply, mccb, mc, thr, on, off, i, heat, speed });
    // 단락은 실제로 100분의 몇 초라 열이 쌓일 틈이 없다. 그림에서 늘린 시간만큼 데우지 않는다
    const peak = Math.max(...i);
    const big = peak === SHORT ? 1 : peak;
    heat += ((big * big - heat) / TAU) / STEPS;
    speed += ((live ? (trouble === 'short' && after ? 0 : 1) : 0) - speed) * (live ? 28 : 12) / STEPS;
  }
  return out;
}
const TABLE = Object.fromEntries((['none', 'over', 'short', 'phase', 'outage'] as const).map((t) => [t, run(t)])) as Record<Trouble, Panel[]>;
export const panel = (trouble: Trouble, q: number): Panel => TABLE[trouble][Math.min(STEPS, Math.max(0, Math.round(q * STEPS)))];
/** 전동기가 q 까지 돈 바퀴 수에 비례하는 값 */
const TURNS = Object.fromEntries(Object.entries(TABLE).map(([t, list]) => { let s = 0; return [t, list.map((p) => (s += p.speed))]; })) as Record<Trouble, number[]>;
export const turned = (trouble: Trouble, q: number) => TURNS[trouble][Math.min(STEPS, Math.max(0, Math.round(q * STEPS)))] / 40;
