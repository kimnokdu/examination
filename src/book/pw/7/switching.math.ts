/**
 * 개폐기를 여닫는 셈. 아크는 전류가 있는 길을 아크를 끄지 못하는 단로기로 끊거나 이을 때 난다.
 * 아크가 이어진 동안 그 단로기는 열려 있어도 전류를 흘리고, 양단 전압은 거의 0이다.
 */

/** 아크의 색. 전류(--flow), 고장(--bad), 상의 색과 헷갈리지 않는 노란 호박색 */
export const ARC = '#e5a100';

/** 개폐기 하나가 잇는 두 점 */
export type Ends = Record<string, readonly [string, string]>;

/** closed 인 개폐기만 따라 a 에서 갈 수 있는 점 */
export function reach(ends: Ends, closed: Record<string, boolean>, a: string): Set<string> {
  const seen = new Set([a]);
  for (let grew = true; grew;) {
    grew = false;
    for (const [id, [x, y]] of Object.entries(ends)) {
      if (!closed[id] || seen.has(x) === seen.has(y)) continue;
      seen.add(x).add(y);
      grew = true;
    }
  }
  return seen;
}

/**
 * 단로기 id 를 지금 여닫아도 아크가 나지 않는가.
 * 다른 길이 두 끝을 이미 잇고 있거나(전압 차가 0), 한쪽 끝이 전원(S)에도 부하(L)에도 닿지 않으면(전류가 흐를 곳이 없다) 괜찮다.
 */
export function harmless(ends: Ends, closed: Record<string, boolean>, id: string): boolean {
  const without = { ...closed, [id]: false };
  const [a, b] = ends[id];
  const fromA = reach(ends, without, a);
  if (fromA.has(b)) return true;
  const fromB = reach(ends, without, b);
  const dead = (s: Set<string>) => !s.has('S') && !s.has('L');
  return dead(fromA) || dead(fromB);
}

/** 전원 S - DS1 - A - 차단기 - B - DS2 - 부하 L */
export const LINE: Ends = { ds1: ['S', 'A'], cb: ['A', 'B'], ds2: ['B', 'L'] };
export type Part = 'ds1' | 'cb' | 'ds2';
export type Note = 'start' | 'blocked' | 'arc' | 'make' | 'busy' | 'cbOpen' | 'cbClose' | 'ok' | 'earlySource' | 'earlyLoad' | 'backClose';

export interface Board {
  /** 날의 자리: 참이면 닫힘 */
  ds1: boolean; cb: boolean; ds2: boolean;
  interlock: boolean;
  /** 열린 채 아크로 전류가 이어지는 단로기 */
  arc: 'ds1' | 'ds2' | null;
  /** 아크에 접점이 상한 단로기 */
  burnt: readonly ('ds1' | 'ds2')[];
  note: Note;
  /** 마지막으로 건드린 것 */
  last: Part | null;
}
export const START: Board = { ds1: true, cb: true, ds2: true, interlock: true, arc: null, burnt: [], note: 'start', last: null };

const closedOf = (b: Board) => ({ ds1: b.ds1 || b.arc === 'ds1', cb: b.cb, ds2: b.ds2 || b.arc === 'ds2' });
/** 부하에 전류가 흐르는가(아크를 거쳐 흐르는 것도 센다) */
export const flows = (b: Board) => reach(LINE, closedOf(b), 'S').has('L');

/** 개폐기 하나를 여닫는다 */
export function operate(b: Board, part: Part): Board {
  const base = { ...b, last: part };
  if (part === 'cb') {
    // 차단기는 아크를 끌 수 있다. 열면 직렬로 이어진 단로기의 아크도 전류가 없어져 꺼진다
    return b.cb ? { ...base, cb: false, arc: null, note: 'cbOpen' } : { ...base, cb: true, note: 'cbClose' };
  }
  if (b.interlock && b.cb) return { ...base, note: 'blocked' };
  if (b.arc && b.arc !== part) return { ...base, note: 'busy' };
  const closing = !b[part];
  if (b.arc === part) return { ...base, [part]: true, arc: null, note: 'make' };
  const next = { ...base, [part]: closing };
  if (!harmless(LINE, closedOf(b), part)) {
    const burnt = b.burnt.includes(part) ? b.burnt : [...b.burnt, part];
    return closing ? { ...next, burnt, note: 'make' } : { ...next, burnt, arc: part, note: 'arc' };
  }
  // 전류가 없어 아크는 없지만 권하는 차례와 다른 때
  if (!b.cb && !closing && part === 'ds1' && b.ds2) return { ...next, note: 'earlySource' };
  if (!b.cb && closing && part === 'ds2' && !b.ds1) return { ...next, note: 'earlyLoad' };
  if (b.cb) return { ...next, note: 'backClose' };
  return { ...next, note: 'ok' };
}
export const lock = (b: Board): Board => ({ ...b, interlock: !b.interlock, note: 'start', last: null });
