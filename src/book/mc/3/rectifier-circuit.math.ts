/**
 * 정류회로 그림의 배선. 그림은 여기의 선과 다이오드만 그리고, 전류의 길도 그 선 위의 점을 차례로 잇는다.
 * 시험이 길을 따라가며 선이 있는지, 다이오드를 순방향으로 지나는지 확인한다.
 */
import { conducting, phaseVoltages, sourcePeak, type DiodeRectifier } from './rectifier-waves.math';

export type Pt = readonly [number, number];
export interface Circuit {
  height: number;
  /** 도선(꺾은선) */
  wires: Pt[][];
  /** 다이오드: 애노드 끝에서 캐소드 끝으로 */
  diodes: { id: string; from: Pt; to: Pt }[];
  /** 전원: 두 끝. plus 가 + 인 때의 전압이 sign * sin(wt - shift) */
  sources: { id: string; a: Pt; b: Pt }[];
  /** 부하 저항: 전류는 언제나 top 에서 bottom 으로 */
  load: { top: Pt; bottom: Pt };
}

const HALF: Circuit = {
  height: 170,
  wires: [[[60, 60], [60, 35], [130, 35]], [[190, 35], [290, 35], [290, 55]], [[290, 125], [290, 150], [60, 150], [60, 120]]],
  diodes: [{ id: 'D1', from: [130, 35], to: [190, 35] }],
  sources: [{ id: 'e', a: [60, 60], b: [60, 120] }],
  load: { top: [290, 55], bottom: [290, 125] },
};
const CENTER: Circuit = {
  height: 200,
  wires: [[[60, 30], [130, 30]], [[180, 30], [260, 30], [260, 100]], [[60, 170], [130, 170]], [[180, 170], [260, 170], [260, 100]], [[260, 100], [200, 100]], [[130, 100], [60, 100]]],
  diodes: [{ id: 'D1', from: [130, 30], to: [180, 30] }, { id: 'D2', from: [130, 170], to: [180, 170] }],
  sources: [{ id: 'upper', a: [60, 30], b: [60, 100] }, { id: 'lower', a: [60, 100], b: [60, 170] }],
  load: { top: [200, 100], bottom: [130, 100] },
};
const BRIDGE: Circuit = {
  height: 200,
  wires: [
    [[50, 75], [140, 75]], [[50, 125], [210, 125]],
    [[140, 30], [210, 30], [310, 30], [310, 65]], [[310, 135], [310, 175], [210, 175], [140, 175]],
    [[140, 30], [140, 35]], [[140, 75], [140, 80]], [[140, 130], [140, 75]], [[140, 175], [140, 170]],
    [[210, 30], [210, 55]], [[210, 95], [210, 125]], [[210, 125], [210, 130]], [[210, 170], [210, 175]],
  ],
  diodes: [
    { id: 'D1', from: [140, 75], to: [140, 35] }, { id: 'D4', from: [140, 170], to: [140, 130] },
    { id: 'D3', from: [210, 95], to: [210, 55] }, { id: 'D2', from: [210, 170], to: [210, 130] },
  ],
  sources: [{ id: 'e', a: [50, 75], b: [50, 125] }],
  load: { top: [310, 65], bottom: [310, 135] },
};
const THREE_HALF: Circuit = {
  height: 200,
  wires: [
    [[30, 35], [30, 175]],
    ...[35, 80, 125].flatMap((y): Pt[][] => [[[30, y], [66, y]], [[98, y], [150, y]], [[190, y], [230, y]]]),
    [[230, 125], [230, 80], [230, 35]], [[230, 35], [305, 35], [305, 70]], [[305, 140], [305, 175], [30, 175]],
  ],
  diodes: [35, 80, 125].map((y, i) => ({ id: `D${i + 1}`, from: [150, y] as Pt, to: [190, y] as Pt })),
  sources: [35, 80, 125].map((y, i) => ({ id: 'abc'[i], a: [98, y] as Pt, b: [66, y] as Pt })),
  load: { top: [305, 70], bottom: [305, 140] },
};
const LEG = [150, 200, 250];
const PHASE_Y = [75, 105, 135];
const THREE_FULL: Circuit = {
  height: 210,
  wires: [
    [[20, 75], [20, 135]],
    ...PHASE_Y.flatMap((y, i): Pt[][] => [[[20, y], [44, y]], [[76, y], [LEG[i], y]]]),
    [[150, 25], [200, 25], [250, 25], [310, 25], [310, 70]], [[310, 140], [310, 185], [250, 185], [200, 185], [150, 185]],
    ...LEG.flatMap((x, i): Pt[][] => [[[x, 25], [x, 30]], [[x, 62], [x, PHASE_Y[i]]], [[x, PHASE_Y[i]], [x, 148]], [[x, 180], [x, 185]]]),
  ],
  diodes: [
    ...['D1', 'D3', 'D5'].map((id, i) => ({ id, from: [LEG[i], 62] as Pt, to: [LEG[i], 30] as Pt })),
    ...['D4', 'D6', 'D2'].map((id, i) => ({ id, from: [LEG[i], 180] as Pt, to: [LEG[i], 148] as Pt })),
  ],
  sources: PHASE_Y.map((y, i) => ({ id: 'abc'[i], a: [76, y] as Pt, b: [44, y] as Pt })),
  load: { top: [310, 70], bottom: [310, 140] },
};
export const CIRCUITS: Record<DiodeRectifier, Circuit> = { half: HALF, center: CENTER, bridge: BRIDGE, 'three-half': THREE_HALF, 'three-full': THREE_FULL };

/** 지금 전류가 한 바퀴 도는 길(처음 점으로 돌아온다). 흐르지 않으면 빈 배열 */
export function currentPath(k: DiodeRectifier, wt: number): Pt[] {
  const on = conducting(k, wt);
  if (!on.length) return [];
  if (k === 'half') return [[60, 120], [60, 60], [60, 35], [130, 35], [190, 35], [290, 35], [290, 55], [290, 125], [290, 150], [60, 150], [60, 120]];
  if (k === 'center') {
    const y = on[0] === 'D1' ? 30 : 170;
    return [[60, 100], [60, y], [130, y], [180, y], [260, y], [260, 100], [200, 100], [130, 100], [60, 100]];
  }
  if (k === 'bridge') {
    return on[0] === 'D1'
      ? [[50, 125], [50, 75], [140, 75], [140, 35], [140, 30], [210, 30], [310, 30], [310, 65], [310, 135], [310, 175], [210, 175], [210, 170], [210, 130], [210, 125], [50, 125]]
      : [[50, 75], [50, 125], [210, 125], [210, 95], [210, 55], [210, 30], [310, 30], [310, 65], [310, 135], [310, 175], [210, 175], [140, 175], [140, 170], [140, 130], [140, 75], [50, 75]];
  }
  if (k === 'three-half') {
    const y = [35, 80, 125][Number(on[0][1]) - 1];
    const up: Pt[] = y === 35 ? [[230, 35]] : y === 80 ? [[230, 80], [230, 35]] : [[230, 125], [230, 80], [230, 35]];
    return [[30, 175], [30, y], [66, y], [98, y], [150, y], [190, y], ...up, [305, 35], [305, 70], [305, 140], [305, 175], [30, 175]];
  }
  const hi = ['D1', 'D3', 'D5'].indexOf(on[0]);
  const lo = ['D4', 'D6', 'D2'].indexOf(on[1]);
  const [xh, yh, xl, yl] = [LEG[hi], PHASE_Y[hi], LEG[lo], PHASE_Y[lo]];
  const top: Pt[] = LEG.filter((x) => x >= xh).map((x) => [x, 25]);
  const bottom: Pt[] = LEG.filter((x) => x >= xl).reverse().map((x) => [x, 185]);
  return [[20, yl], [20, yh], [44, yh], [76, yh], [xh, yh], [xh, 62], [xh, 30], ...top, [310, 25], [310, 70], [310, 140], [310, 185], ...bottom, [xl, 180], [xl, 148], [xl, yl], [76, yl], [44, yl], [20, yl]];
}

/** 전원의 a 끝(그림의 위쪽이나 부하 쪽)이 b 끝보다 높은 전압(E = 1) */
export function sourceVoltage(k: DiodeRectifier, id: string, wt: number): number {
  if (k === 'three-half' || k === 'three-full') return phaseVoltages(k, wt)['abc'.indexOf(id)];
  return sourcePeak(k) * Math.sin(wt);
}
