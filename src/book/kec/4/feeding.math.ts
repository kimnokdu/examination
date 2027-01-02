/**
 * 교류 급전의 세 방식에서 전류가 돌아가는 길(일반 원리, 이상적인 변압기).
 * 자리 x 는 변전소를 0, 그림에 보이는 선로 끝을 1 로 한 값이다.
 * 전류의 부호는 a 에서 b 로 흐르면 +다.
 */
export type Wire = 'feed' | 'cat' | 'rail' | 'earth';
export type Mode = 'direct' | 'bt' | 'at';
export interface Node { x: number; wire: Wire }
export interface Edge {
  a: Node;
  b: Node;
  i: number;
  /** line: 선로 방향의 전선·레일·대지, train: 열차, sub: 변전소, coil: 변압기 권선과 흡상선 */
  kind: 'line' | 'train' | 'sub' | 'coil';
}

/** 열차가 받는 전류(보기 값) [A] */
export const TRAIN = 100;
/** 직접급전에서 대지로 새는 몫(그림의 값) */
export const EARTH_SHARE = 0.4;
/** 흡상변압기(BT)의 자리와 흡상선의 자리(그림의 값) */
export const BT_AT: readonly number[] = [0.25, 0.7];
export const BOOSTER: readonly number[] = [0.41, 0.94];
/** 단권변압기(AT)의 자리(그림의 값) */
export const AT_AT: readonly number[] = [0.5, 1];

const at = (x: number, wire: Wire): Node => ({ x, wire });
const line = (wire: Wire, x1: number, x2: number, i: number): Edge => ({ a: at(x1, wire), b: at(x2, wire), i, kind: 'line' });

/** 한 전선을 자리들로 잘라, 조각마다 전류(선로 끝 쪽이 +)를 정한다 */
function split(wire: Wire, xs: readonly number[], current: (mid: number) => number): Edge[] {
  const s = [...new Set(xs)].sort((p, q) => p - q);
  return s.slice(1).map((x, k) => line(wire, s[k], x, current((s[k] + x) / 2)));
}

function direct(x: number): Edge[] {
  const earth = TRAIN * EARTH_SHARE;
  const rail = TRAIN - earth;
  return [
    line('cat', 0, x, TRAIN),
    line('rail', 0, x, -rail),
    line('earth', 0, x, -earth),
    { a: at(x, 'cat'), b: at(x, 'rail'), i: TRAIN, kind: 'train' },
    { a: at(x, 'rail'), b: at(x, 'earth'), i: earth, kind: 'coil' },
    { a: at(0, 'earth'), b: at(0, 'rail'), i: earth, kind: 'coil' },
    { a: at(0, 'rail'), b: at(0, 'cat'), i: TRAIN, kind: 'sub' },
  ];
}

/** BT: 귀선 전류가 레일을 떠나 올라가는 흡상선의 자리. BT1 앞이면 레일로 곧장 변전소에 간다 */
export function btReturn(x: number): number {
  if (x < BT_AT[0]) return 0;
  return x < BT_AT[1] ? BOOSTER[0] : BOOSTER[1];
}

function bt(x: number): Edge[] {
  const up = btReturn(x);
  const marks = [0, x, ...BT_AT, ...BOOSTER, 1];
  const between = (m: number, p: number, q: number) => m > Math.min(p, q) && m < Math.max(p, q);
  return [
    // 전차선은 변전소에서 열차까지만 흐른다
    ...split('cat', marks, (m) => (m < x ? TRAIN : 0)),
    // 레일은 열차에서 흡상선(또는 변전소)까지만 흐른다
    ...split('rail', marks, (m) => (between(m, x, up) ? (up > x ? TRAIN : -TRAIN) : 0)),
    // 부급전선은 흡상선에서 변전소까지 돌아온다
    ...split('feed', marks, (m) => (m < up ? -TRAIN : 0)),
    ...BOOSTER.map((b): Edge => ({ a: at(b, 'rail'), b: at(b, 'feed'), i: b === up ? TRAIN : 0, kind: 'coil' })),
    { a: at(x, 'cat'), b: at(x, 'rail'), i: TRAIN, kind: 'train' },
    ...(up === 0 ? [{ a: at(0, 'rail'), b: at(0, 'feed'), i: 0, kind: 'coil' } as Edge] : []),
    // 변전소: 돌아온 전류를 다시 전차선에 내보낸다
    { a: at(0, up === 0 ? 'rail' : 'feed'), b: at(0, 'cat'), i: TRAIN, kind: 'sub' },
  ];
}

/**
 * AT: 열차의 전류는 열차 양옆의 두 AT(변전소를 포함)로 거리에 반비례해 나뉜다.
 * AT 는 레일에서 받은 J 를 J/2 씩 전차선과 급전선으로 보낸다.
 */
export function atShare(x: number): { left: number; right: number; nodes: [number, number]; a: number; b: number } {
  const stops = [0, ...AT_AT];
  const k = x < AT_AT[0] ? 0 : 1;
  const [p, q] = [stops[k], stops[k + 1]];
  // 반쪽이 정수가 되도록 짝수로 맞춘다
  const b = 2 * Math.round((TRAIN * (x - p)) / (q - p) / 2);
  return { left: p, right: q, nodes: [k, k + 1], a: TRAIN - b, b };
}

function autotransformer(x: number): Edge[] {
  const s = atShare(x);
  const stops = [0, ...AT_AT];
  const marks = [...stops, x];
  /** 각 AT(변전소 포함)가 레일에서 받는 전류 */
  const taken = stops.map((p) => (p === s.left ? s.a : p === s.right ? s.b : 0));
  // 급전선: AT 가 내보낸 J/2 가 모두 변전소 쪽으로 돌아간다
  const feed = (m: number) => -AT_AT.reduce((sum, p, k) => sum + (p > m ? taken[k + 1] / 2 : 0), 0);
  // 전차선: 열차 왼쪽은 (왼쪽 AT 와 그 앞에서 온 것), 오른쪽은 오른쪽 AT 에서 왼쪽으로 오는 것
  const sent = TRAIN - (s.left === 0 ? s.b / 2 : TRAIN / 2);
  const cat = (m: number) => {
    const fromRight = AT_AT.reduce((sum, p, k) => sum + (p > m ? taken[k + 1] / 2 : 0), 0);
    return m < x ? sent + AT_AT.reduce((sum, p, k) => sum + (p < m ? taken[k + 1] / 2 : 0), 0) : -fromRight;
  };
  return [
    ...split('cat', marks, cat),
    ...split('feed', marks, feed),
    ...split('rail', marks, (m) => (m > s.left && m < x ? -s.a : m > x && m < s.right ? s.b : 0)),
    { a: at(x, 'cat'), b: at(x, 'rail'), i: TRAIN, kind: 'train' },
    // 변전소: 가운데(중성점)가 레일에 닿은 권선. 급전선 → 레일 → 전차선
    { a: at(0, 'feed'), b: at(0, 'rail'), i: -feed(1e-6), kind: 'sub' },
    { a: at(0, 'rail'), b: at(0, 'cat'), i: sent, kind: 'sub' },
    // AT: 레일에서 J 를 받아 절반씩 위아래 권선으로 보낸다
    ...AT_AT.flatMap((p, k): Edge[] => [
      { a: at(p, 'rail'), b: at(p, 'cat'), i: taken[k + 1] / 2, kind: 'coil' },
      { a: at(p, 'rail'), b: at(p, 'feed'), i: taken[k + 1] / 2, kind: 'coil' },
    ]),
  ];
}

export function paths(mode: Mode, x: number): Edge[] {
  return mode === 'direct' ? direct(x) : mode === 'bt' ? bt(x) : autotransformer(x);
}

/** 선마다의 전류가 같은 선로의 한 토막. 양 끝의 이름과 선마다의 전류(선로 끝 쪽이 +)를 담는다 */
export interface Span { a: number; b: number; from: string; to: string; i: Record<Wire, number> }

/** 선로를 전류가 바뀌는 곳에서만 끊은 토막들(그림 아래의 표) */
export function spans(mode: Mode, x: number): Span[] {
  const lines = paths(mode, x).filter((e) => e.kind === 'line');
  const stops = [...new Set(lines.flatMap((e) => [e.a.x, e.b.x]))].sort((p, q) => p - q);
  const name = (p: number) => {
    if (p === x) return '열차';
    if (p === 0) return '변전소';
    if (mode === 'at' && AT_AT.includes(p)) return `AT${AT_AT.indexOf(p) + 1}`;
    if (mode === 'bt' && BOOSTER.includes(p)) return '흡상선';
    return '끝';
  };
  const out: Span[] = [];
  for (let k = 1; k < stops.length; k++) {
    const [a, b] = [stops[k - 1], stops[k]];
    const mid = (a + b) / 2;
    const i: Record<Wire, number> = { feed: 0, cat: 0, rail: 0, earth: 0 };
    for (const e of lines) if (e.a.x < mid && mid < e.b.x) i[e.a.wire] = e.i + 0;
    const last = out[out.length - 1];
    if (last && (Object.keys(i) as Wire[]).every((w) => last.i[w] === i[w])) { last.b = b; last.to = name(b); }
    else out.push({ a, b, from: name(a), to: name(b), i });
  }
  return out;
}

/** 마디마다 들어온 전류에서 나간 전류를 뺀 값(모두 0이어야 한다) */
export function balance(edges: readonly Edge[]): Map<string, number> {
  const out = new Map<string, number>();
  const add = (n: Node, v: number) => {
    const key = `${n.wire}@${n.x.toFixed(6)}`;
    out.set(key, (out.get(key) ?? 0) + v);
  };
  for (const e of edges) { add(e.a, -e.i); add(e.b, e.i); }
  return out;
}
