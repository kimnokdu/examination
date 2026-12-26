/** 랭킨·재열·재생 사이클의 셈과, 그림에서 물과 증기가 지나는 길 */
import { isobarBetween, satAt } from './steam.math';
import { IMPROVE, STATE } from './steam.data';

const S = STATE;
export type Mode = 'rankine' | 'reheat' | 'regen';
export const KELVIN = 273.15;

/** 카르노 효율. 온도는 ℃ 로 받아 켈빈으로 셈한다 */
export const carnot = (hot: number, cold: number): number => 1 - (cold + KELVIN) / (hot + KELVIN);

export function rankine() {
  const wT = S.p3.h - S.p4.h, wP = S.p2.h - S.p1.h, q1 = S.p3.h - S.p2.h, q2 = S.p4.h - S.p1.h;
  return { wT, wP, q1, q2, eta: (wT - wP) / q1, x: quality(S.p4.s, S.p4.T) };
}
export function reheat() {
  const wT = S.p3.h - S.rh1.h + (S.rh2.h - S.rh3.h), wP = S.p2.h - S.p1.h;
  const q1 = S.p3.h - S.p2.h + (S.rh2.h - S.rh1.h), q2 = S.rh3.h - S.p1.h;
  return { wT, wP, q1, q2, eta: (wT - wP) / q1, x: quality(S.rh3.s, S.rh3.T) };
}
/** 혼합식 급수가열기: 보일러로 가는 1 kg 가운데 y 를 터빈에서 뽑는다 */
export function regen() {
  const y = (S.fwOut.h - S.fwIn.h) / (S.ex.h - S.fwIn.h);
  const wT = S.p3.h - S.ex.h + (1 - y) * (S.ex.h - S.p4.h);
  const wP = (1 - y) * (S.fwIn.h - S.p1.h) + (S.fwPump.h - S.fwOut.h);
  const q1 = S.p3.h - S.fwPump.h, q2 = (1 - y) * (S.p4.h - S.p1.h);
  return { y, wT, wP, q1, q2, eta: (wT - wP) / q1, x: quality(S.p4.s, S.p4.T) };
}
export const RESULT = { rankine, reheat, regen };

/** 습증기의 건도: 포화선에서의 자리 */
export function quality(s: number, T: number): number {
  const { f, g } = satAt(T);
  return Math.min(1, Math.max(0, (s - f) / (g - f)));
}

/** 압력·온도·복수기 압력을 바꾼 랭킨 사이클 */
export function improved(p: 5 | 10 | 15, T: 400 | 500 | 600, pc: 5 | 20 | 100) {
  const [wT, wP, q1, x, s4, Tc, s1, h3, s3] = IMPROVE[`${p}/${T}/${pc}`];
  return { wT, wP, q1, x, s4, Tc, s1, h3, s3, eta: (wT - wP) / q1 };
}
/** 그 사이클의 T-s 둘레: 1(2) → 보일러 → 3 → 4 → 1 */
export function outline(p: 5 | 10 | 15, T: 400 | 500 | 600, pc: 5 | 20 | 100): [number, number][] {
  const c = improved(p, T, pc);
  const heat = isobarBetween(String(p) as '5', c.s1, c.s3);
  return [[c.s1, c.Tc], ...heat, [c.s3, c.Tc], [c.s1, c.Tc]];
}

type Pt = [number, number];
export type Gate = { at: Pt; q: number | 'sat' };
export interface Leg {
  id: string;
  /** 그림 아래의 이름 */
  name: string;
  /** 걸리는 몫(같은 사이클 안의 비) */
  share: number;
  fluid: 'water' | 'steam';
  /** T-s 선도에서 가는 길 [s, T] */
  ts: Pt[];
  /** 장치 그림(360 × 163)에서 가는 길. 장치 밖의 관도 들어 있다 */
  plant: Pt[];
  /**
   * 상태가 바뀌는 자리. 첫 점이 장치의 들어가는 곳(상태 0), 끝 점이 나오는 곳(상태 1)이고 모두 plant 위에 있다.
   * 그 밖의 관에서는 상태가 그대로다. 'sat' 은 T-s 길에서 끓기 시작하는 자리다
   */
  gates: Gate[];
  text: string;
  /** 뽑은 증기가 함께 가는 길 */
  side?: { ts: Pt[]; plant: Pt[]; gates: Gate[] };
  /** 급수 1 kg 가운데 일부만 지나는 길 */
  part?: boolean;
}
const n1 = (v: number) => v.toFixed(1);
/** 장치의 들어가는 곳과 나오는 곳 */
const span = (from: Pt, to: Pt): Gate[] => [{ at: from, q: 0 }, { at: to, q: 1 }];
/** 보일러: 들어가서, 관의 색이 바뀌는 (28, 80)에서 끓기 시작하고, (96, 28)로 나온다 */
const BOILER: Gate[] = [{ at: [96, 134], q: 0 }, { at: [28, 80], q: 'sat' }, { at: [96, 28], q: 1 }];
const IN_PUMP = span([271, 134], [253, 134]);
const IN_CONDENSER = span([297, 94], [297, 118]);
const at = (s: { s: number; T: number }): Pt => [s.s, s.T];

/** 장치 그림의 관 */
export const PIPE = {
  boiler: [[96, 134], [28, 134], [28, 28], [96, 28]] as Pt[],
  main: [[96, 28], [176, 28], [176, 38]] as Pt[],
  turbine: [[176, 38], [236, 38]] as Pt[],
  exhaust: [[236, 38], [236, 80], [297, 80], [297, 94]] as Pt[],
  condenser: [[297, 94], [297, 118]] as Pt[],
  toPump: [[297, 118], [297, 134], [244, 134]] as Pt[],
  // 재열
  toHigh: [[96, 28], [130, 28], [130, 38]] as Pt[],
  high: [[130, 38], [166, 38]] as Pt[],
  cold: [[166, 38], [166, 72], [96, 72]] as Pt[],
  reheater: [[96, 72], [52, 72], [52, 96], [96, 96]] as Pt[],
  hot: [[96, 96], [204, 96], [204, 46]] as Pt[],
  low: [[204, 46], [204, 38], [236, 38]] as Pt[],
  // 재생
  feed: [[244, 134], [196, 134]] as Pt[],
  heater: [[196, 134], [148, 134]] as Pt[],
  feed2: [[148, 134], [96, 134]] as Pt[],
  bleedTurbine: [[176, 38], [202, 38]] as Pt[],
  bleed: [[202, 38], [202, 108], [172, 108], [172, 134]] as Pt[],
};

export function legs(mode: Mode): Leg[] {
  const heat = (from: { s: number; T: number }) => isobarBetween('10', from.s, S.p3.s);
  const pump = (share = 1): Leg => ({
    id: 'pump', name: '1→2 급수펌프: 단열압축', share, gates: IN_PUMP, part: mode === 'regen', fluid: 'water', ts: [at(S.p1), at(mode === 'regen' ? S.fwIn : S.p2)],
    plant: mode === 'regen' ? [...PIPE.toPump, ...PIPE.feed] : [...PIPE.toPump, [96, 134]],
    text: mode === 'regen'
      ? '복수기의 물을 급수가열기의 압력 1 MPa까지만 올린다. 온도는 거의 그대로라 두 점이 겹쳐 보인다.'
      : `물의 압력을 5 kPa에서 10 MPa로 올린다. 펌프의 일은 ${n1(S.p2.h - S.p1.h)} kJ/kg뿐이고 온도는 거의 그대로라 점 1과 2가 겹쳐 보인다.`,
  });
  const condense = (from: { s: number; T: number }, q: number, name: string): Leg => ({
    id: 'cond', name, share: 2, fluid: 'steam', ts: [at(from), at(S.p1)], plant: PIPE.condenser, gates: IN_CONDENSER, part: mode === 'regen',
    text: mode === 'regen'
      ? `압력과 온도(${n1(S.p1.T)} ℃)가 그대로인 채 증기가 물이 된다. 선도는 1 kg마다의 상태다. 이 선을 지나는 것은 ${(1 - regen().y).toFixed(3)} kg뿐이라 버리는 열도 ${n1(q)} kJ로 준다.`
      : `압력과 온도(${n1(S.p1.T)} ℃)가 그대로인 채 증기가 물이 된다. 1 kg의 급수마다 냉각수에 ${n1(q)} kJ을 버린다.`,
  });
  if (mode === 'rankine') {
    const r = rankine();
    return [
      pump(),
      { id: 'boil', name: '2→3 보일러: 등압가열', share: 4, fluid: 'water', gates: BOILER, ts: [at(S.p2), ...heat(S.p2).slice(1)], plant: [...PIPE.boiler, ...PIPE.main.slice(1)],
        text: `압력 10 MPa 그대로 열 ${n1(r.q1)} kJ/kg를 받는다. 데워지고, ${n1(satTemp10())} ℃에서 끓고, 과열기에서 ${S.p3.T.toFixed(0)} ℃의 과열증기가 된다.` },
      { id: 'turb', name: '3→4 터빈: 단열팽창', share: 2, gates: span([176, 38], [236, 60]), fluid: 'steam', ts: [at(S.p3), at(S.p4)], plant: [...PIPE.turbine, ...PIPE.exhaust.slice(1)],
        text: `증기가 팽창하며 ${n1(r.wT)} kJ/kg의 일을 한다. 끝(점 4)의 건도는 ${(r.x * 100).toFixed(1)} %라 물방울이 섞여 있다.` },
      condense(S.p4, r.q2, '4→1 복수기: 등압방열'),
    ];
  }
  if (mode === 'reheat') {
    const r = reheat();
    return [
      pump(),
      { id: 'boil', name: '2→3 보일러: 등압가열', share: 4, fluid: 'water', gates: BOILER, ts: heat(S.p2), plant: [...PIPE.boiler, ...PIPE.toHigh.slice(1)],
        text: '여기까지는 랭킨 사이클과 같다. 10 MPa에서 500 ℃의 과열증기를 만든다.' },
      { id: 'high', name: '3→4 고압터빈: 단열팽창', share: 1.5, fluid: 'steam', gates: span([130, 38], [166, 52]), ts: [at(S.p3), at(S.rh1)], plant: [...PIPE.high, ...PIPE.cold.slice(1)],
        text: `증기를 2 MPa(${n1(S.rh1.T)} ℃)까지만 팽창시키고 터빈 밖으로 빼낸다.` },
      { id: 'reheat', name: '4→5 재열기: 등압가열', share: 2, fluid: 'steam', gates: span([96, 72], [96, 96]), ts: isobarBetween('2', S.rh1.s, S.rh2.s), plant: [...PIPE.reheater, ...PIPE.hot.slice(1)],
        text: `보일러로 돌아가 ${S.rh2.T.toFixed(0)} ℃까지 다시 데워진다. 받는 열은 ${n1(S.rh2.h - S.rh1.h)} kJ/kg다.` },
      { id: 'low', name: '5→6 저압터빈: 단열팽창', share: 2, fluid: 'steam', gates: span([204, 46], [236, 59]), ts: [at(S.rh2), at(S.rh3)], plant: [...PIPE.low, ...PIPE.exhaust.slice(1)],
        text: `나머지 일을 한다. 끝(점 6)의 건도가 ${(r.x * 100).toFixed(1)} %로, 재열하지 않을 때의 ${(rankine().x * 100).toFixed(1)} %보다 물방울이 훨씬 적다.` },
      condense(S.rh3, r.q2, '6→1 복수기: 등압방열'),
    ];
  }
  const g = regen();
  const bleedTs: Pt[] = [at(S.ex), ...isobarBetween('1', S.fwOut.s, S.ex.s).reverse().slice(1)];
  const waiting = { ts: [at(S.ex)], plant: [[172, 120], [172, 120]] as Pt[], gates: [] as Gate[] };
  const list: Leg[] = [
    pump(),
    { id: 'heater', name: '2→6 급수가열기: 추기와 섞기', share: 1.5, fluid: 'water', gates: span([196, 134], [148, 134]), ts: isobarBetween('1', S.fwIn.s, S.fwOut.s), plant: PIPE.heater,
      text: `뽑아 온 증기 ${g.y.toFixed(3)} kg이 급수 ${(1 - g.y).toFixed(3)} kg과 섞여 물이 되며 열을 준다. 합친 1 kg이 ${n1(S.fwOut.T)} ℃가 된다.`,
      side: { ts: bleedTs, plant: [[172, 120], [172, 134]], gates: span([172, 120], [172, 134]) } },
    { id: 'pump2', name: '6→7 둘째 급수펌프', share: 1, fluid: 'water', gates: span([131, 134], [113, 134]), ts: [at(S.fwOut), at(S.fwPump)], plant: PIPE.feed2,
      text: `합친 물을 다시 10 MPa까지 올린다. 점 6과 7도 겹쳐 보인다.` },
    { id: 'boil', name: '7→3 보일러: 등압가열', share: 3.5, fluid: 'water', gates: BOILER, ts: heat(S.fwPump), plant: [...PIPE.boiler, ...PIPE.main.slice(1)],
      text: `${n1(S.fwPump.T)} ℃의 물에서 시작하므로 받는 열이 ${n1(g.q1)} kJ/kg로 줄었다. 차가운 물을 데우는 앞부분을 추기가 대신했다.` },
    { id: 'turb', name: '3→5 터빈: 추기까지', share: 1, fluid: 'steam', gates: span([176, 38], [202, 38]), ts: [at(S.p3), at(S.ex)], plant: PIPE.bleedTurbine,
      text: `1 kg이 모두 1 MPa까지 일한다. 여기서 ${g.y.toFixed(3)} kg을 뽑아 급수가열기로 보낸다.` },
    { id: 'turb2', name: '5→4 터빈: 남은 증기', share: 1.5, fluid: 'steam', part: true, gates: span([202, 38], [236, 60]), ts: [at(S.ex), at(S.p4)], plant: [[202, 38], ...PIPE.turbine.slice(1), ...PIPE.exhaust.slice(1)],
      text: `남은 ${(1 - g.y).toFixed(3)} kg만 끝까지 팽창한다.`,
      // 뽑은 증기는 같은 때 추기관을 지나 가열기 앞까지 간다. 관에서는 상태 5 그대로다
      side: { ts: [at(S.ex)], plant: PIPE.bleed.slice(0, -1).concat([[172, 120]]), gates: [] } },
    { ...condense(S.p4, g.q2, '4→1 복수기: 등압방열'), side: waiting },
  ];
  // 급수펌프가 도는 동안 뽑은 증기는 가열기 문 앞에 있다
  return list.map((l) => (l.id === 'pump' ? { ...l, side: waiting } : l));
}
/** 10 MPa 포화수의 s. 보일러 안의 길에서 물이 끓기 시작하는 자리 */
export const SF10 = 3.3603;

const length = (p: readonly Pt[]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
/** 꺾은선 위의 점 at 까지가 전체 길이에서 차지하는 몫 */
export function shareTo(pts: readonly Pt[], [x, y]: Pt): number {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (Math.abs(Math.hypot(x - a[0], y - a[1]) + Math.hypot(b[0] - x, b[1] - y) - d) < 1e-6) {
      return (length(pts.slice(0, i + 1)) + Math.hypot(x - a[0], y - a[1])) / (length(pts) || 1);
    }
  }
  throw new Error(`길 위에 없는 점: ${x}, ${y}`);
}
/**
 * 장치 그림의 점이 plant 에서 u 만큼 갔을 때, T-s 길에서는 어디까지 갔는가(q, 0~1).
 * 장치 안에서만 늘고 관에서는 끝값에 머문다(pipe). 선도의 길이는 화면 눈금(sx, sy)으로 잰다.
 */
export function stateOn(path: { ts: readonly Pt[]; plant: readonly Pt[]; gates: readonly Gate[] }, u: number, sx: number, sy: number): { q: number; pipe: boolean } {
  const { ts, plant, gates } = path;
  if (!gates.length) return { q: 0, pipe: true };
  const scaled = ts.map(([a, t]): Pt => [a * sx, t * sy]);
  const sat = () => length(scaled.slice(0, ts.findIndex(([a]) => a >= SF10 - 1e-3) + 1)) / length(scaled);
  const k = gates.map((g) => ({ u: shareTo(plant, g.at), q: g.q === 'sat' ? sat() : g.q }));
  if (u < k[0].u - 1e-9) return { q: k[0].q, pipe: true };
  for (let i = 1; i < k.length; i++) if (u <= k[i].u) {
    return { q: k[i - 1].q + ((k[i].q - k[i - 1].q) * (u - k[i - 1].u)) / (k[i].u - k[i - 1].u), pipe: false };
  }
  return { q: k[k.length - 1].q, pipe: u > k[k.length - 1].u + 1e-9 };
}
/** 10 MPa 의 끓는 온도 */
export function satTemp10(): number {
  const r = isobarBetween('10', SF10, 5.6159);
  return r[0][1];
}

/** 한 바퀴의 자리 phase(0~1)가 어느 길의 어디인가 */
export function legAt(list: readonly Leg[], phase: number): { index: number; u: number } {
  const total = list.reduce((a, l) => a + l.share, 0);
  let rest = (((phase % 1) + 1) % 1) * total;
  for (let i = 0; i < list.length; i++) {
    if (rest < list[i].share || i === list.length - 1) return { index: i, u: Math.min(1, rest / list[i].share) };
    rest -= list[i].share;
  }
  return { index: 0, u: 0 };
}
/** 꺾은선의 길이에서 u(0~1) 만큼 간 점 */
export function along(pts: readonly (readonly [number, number])[], u: number): [number, number] {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let rest = Math.min(1, Math.max(0, u)) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (rest <= len[i] || i === len.length - 1) {
      const k = len[i] ? Math.min(1, rest / len[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    rest -= len[i];
  }
  return [pts[0][0], pts[0][1]];
}
