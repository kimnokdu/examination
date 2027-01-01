/** 3-2: 풍압하중(KEC 331.6), 지지선(331.11), 지지물의 매설 깊이(331.7) */

export type Kind = 'A' | 'B' | 'C'; // 갑종, 을종, 병종
export type Dir = 'across' | 'along'; // 바람이 전선로에 직각, 전선로 방향

/** 갑종: 수직 투영면적 1 m²에 대한 풍압 [Pa] (표 331.6-1) */
export const GAP = {
  wood: 588, ironRound: 588, ironTriangle: 1412, ironSquare: 1117, rcRound: 588, rcOther: 882,
  towerSingleRound: 588, towerSingleOther: 1117, towerPipe: 1255, towerOther: 2157,
  wire: 745, bundle: 666, insulator: 1039, armSingle: 1196, armOther: 1627,
} as const;
export type Part = keyof typeof GAP;

/** 을종 빙설의 두께 [m] */
export const ICE = 0.006;

export function pressure(kind: Kind, part: Part): number {
  if (kind === 'A') return GAP[part];
  if (kind === 'B' && part === 'wire') return 372;
  if (kind === 'B' && part === 'bundle') return 333;
  return GAP[part] / 2;
}

/** 331.6의 3: 빙설이 많은지와 계절로 고른다. coast 는 저온계절에 최대풍압이 생기는 지방 */
export type Region = 'plain' | 'snow' | 'coast';
export function kindsFor(region: Region, season: 'hot' | 'cold'): Kind[] {
  if (season === 'hot') return ['A'];
  return region === 'plain' ? ['C'] : region === 'snow' ? ['B'] : ['A', 'B']; // 해안은 둘 가운데 큰 것
}

/** 그림의 보기 전선로. 치수는 규정이 아니라 그림이 고른 값이다 */
export const LINE = {
  height: 10, // 지표 위 높이 [m]
  buried: 2, // 전장 12 m 의 6분의 1
  poleDia: 0.25, // [m]
  wireDia: 0.014, // [m]
  wires: 3,
  span: 50, // 지지물 간 거리 [m]
  insulatorArea: 0.03, // 애자장치 하나의 투영면적 [m²]
  armArea: 0.135, // 완금을 전선로 방향에서 본 투영면적 [m²]
  guyHeight: 9, // 지지선을 붙인 높이 [m]
} as const;

export interface Loads {
  pole: number; wire: number; wires: number; insulators: number; arm: number; total: number;
  /** 지표면 둘레의 모멘트 [N·m] */
  moment: number;
  /** 전선 하나의 바깥지름(빙설 포함) [m] */
  dia: number;
}

/** 단주형상(331.6의 2 가): 직각 방향은 지지물·가섭선·애자장치, 전선로 방향은 지지물·애자장치·완금류 */
export function loads(kind: Kind, dir: Dir): Loads {
  const dia = LINE.wireDia + (kind === 'B' ? 2 * ICE : 0);
  const pole = pressure(kind, 'rcRound') * LINE.poleDia * LINE.height;
  const wire = dir === 'across' ? pressure(kind, 'wire') * dia * LINE.span : 0;
  const insulators = pressure(kind, 'insulator') * LINE.insulatorArea * LINE.wires;
  const arm = dir === 'along' ? pressure(kind, 'armSingle') * LINE.armArea : 0;
  const wires = wire * LINE.wires;
  const total = pole + wires + insulators + arm;
  const moment = pole * (LINE.height / 2) + (wires + insulators + arm) * LINE.height;
  return { pole, wire, wires, insulators, arm, total, moment, dia };
}

/** 화면에 적는 힘 [N]. 항마다 반올림하고 합은 반올림한 값끼리 더해, 화면의 수가 서로 맞게 한다 */
export function shown(l: Loads) {
  const [pole, wires, insulators, arm] = [l.pole, l.wires, l.insulators, l.arm].map(Math.round);
  return { pole, wires, insulators, arm, total: pole + wires + insulators + arm };
}

export const GUY_SAFETY = 2.5;
export const GUY_MIN = 4310; // 허용 인장하중의 최저 [N]

/**
 * 지지선이 바람의 모멘트를 모두 맡는다고 놓을 때. dist 는 전주에서 지지선 밑동까지의 수평거리 [m].
 * sin θ 는 지지선과 전주가 이루는 각의 사인이다.
 */
export function guy(moment: number, dist: number) {
  const h = LINE.guyHeight;
  const horizontal = moment / h;
  const sin = dist / Math.hypot(dist, h);
  const tension = horizontal / sin;
  const allow = Math.max(tension, GUY_MIN);
  return { horizontal, sin, tension, allow, breaking: GUY_SAFETY * allow };
}

export type Load = 'light' | 'mid' | 'heavy';
export type Pole = 'rc' | 'wood';
/**
 * 331.7의 1 단서: 안전율 계산 대신 매설 깊이를 지키는 경우. 해당하는 조건이 없으면 null.
 * light 는 설계하중 6.8 kN 이하, mid 는 6.8 kN 초과 9.8 kN 이하, heavy 는 9.81 kN 초과 14.72 kN 이하.
 */
export function embedDepth(len: number, load: Load, pole: Pole = 'rc'): { depth: number; clause: '가' | '나' | '다' | '라' } | null {
  const base = len <= 15 ? len / 6 : 2.5; // 가(1), (2)
  if (pole === 'wood') return { depth: base, clause: '가' };
  if (load === 'light') {
    if (len <= 16) return { depth: base, clause: '가' };
    return len <= 20 ? { depth: 2.8, clause: '나' } : null;
  }
  if (len < 14 || len > 20) return null;
  if (load === 'mid') return { depth: base + 0.3, clause: '다' };
  return { depth: len <= 15 ? len / 6 + 0.5 : len <= 18 ? 3 : 3.2, clause: '라' };
}

/** 설계하중 [kN] 이 어느 구분인가. 9.8 초과 9.81 이하는 조문의 어느 구분에도 들지 않는다 */
export function loadClass(kN: number): Load | null {
  if (kN <= 6.8) return 'light';
  if (kN <= 9.8) return 'mid';
  if (kN > 9.81 && kN <= 14.72) return 'heavy';
  return null;
}
