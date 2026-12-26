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
/** 마지막 조작으로 일어난 일. 지금의 상태만으로는 알 수 없는 것만 적는다 */
export type Event =
  | 'blocked' | 'busy' | 'cut' | 'make' | 'rejoin' | 'cbCut' | 'cbQuench' | 'cbDead' | 'cbClose' | 'ok'
  | 'earlySource' | 'earlyLoad' | 'backClose' | 'lockOn' | 'lockOff';

export interface Board {
  /** 날의 자리: 참이면 닫힘 */
  ds1: boolean; cb: boolean; ds2: boolean;
  interlock: boolean;
  /** 열린 채 아크로 전류가 이어지는 단로기 */
  arc: 'ds1' | 'ds2' | null;
  /** 아크에 접점이 상한 단로기 */
  burnt: readonly ('ds1' | 'ds2')[];
  event: Event | null;
}
export const START: Board = { ds1: true, cb: true, ds2: true, interlock: true, arc: null, burnt: [], event: null };

const closedOf = (b: Board) => ({ ds1: b.ds1 || b.arc === 'ds1', cb: b.cb, ds2: b.ds2 || b.arc === 'ds2' });
/** 부하에 전류가 흐르는가(아크를 거쳐 흐르는 것도 센다) */
export const flows = (b: Board) => reach(LINE, closedOf(b), 'S').has('L');

/** 개폐기 하나를 여닫는다 */
export function operate(b: Board, part: Part): Board {
  if (part === 'cb') {
    if (!b.cb) return { ...b, cb: true, event: 'cbClose' };
    // 차단기는 아크를 끌 수 있다. 열면 직렬로 이어진 단로기의 아크도 전류가 없어져 꺼진다
    return { ...b, cb: false, arc: null, event: b.arc ? 'cbQuench' : flows(b) ? 'cbCut' : 'cbDead' };
  }
  if (b.interlock && b.cb) return { ...b, event: 'blocked' };
  if (b.arc && b.arc !== part) return { ...b, event: 'busy' };
  if (b.arc === part) return { ...b, [part]: true, arc: null, event: 'rejoin' };
  const closing = !b[part];
  const next: Board = { ...b, [part]: closing };
  if (!harmless(LINE, closedOf(b), part)) {
    const burnt = b.burnt.includes(part) ? b.burnt : [...b.burnt, part];
    return closing ? { ...next, burnt, event: 'make' } : { ...next, burnt, arc: part, event: 'cut' };
  }
  // 전류가 없어 아크는 없지만 권하는 차례와 다른 때
  if (!b.cb && !closing && part === 'ds1' && b.ds2) return { ...next, event: 'earlySource' };
  if (!b.cb && closing && part === 'ds2' && !b.ds1) return { ...next, event: 'earlyLoad' };
  return { ...next, event: b.cb ? 'backClose' : 'ok' };
}
export const lock = (b: Board): Board => ({ ...b, interlock: !b.interlock, event: b.interlock ? 'lockOff' : 'lockOn' });

const EVENTS: Record<Event, string> = {
  blocked: '인터록이 막았다. 단로기는 아크를 못 끄니 차단기를 먼저 연다.',
  busy: '다른 단로기는 건드리지 않는다.',
  cut: '단로기는 아크를 끄지 못한다.',
  make: '단로기로 전류를 이었다. 아크가 튀어 접점이 상했다.',
  rejoin: '그 단로기를 다시 넣었다. 접점은 상했다.',
  cbCut: '차단기가 부하전류를 끊었다. 다음은 부하 쪽(DS2)이다.',
  cbQuench: '차단기가 전류를 끊어 단로기의 아크도 꺼졌다.',
  cbDead: '차단기를 열었다. 끊을 전류는 없었다.',
  cbClose: '차단기를 넣었다.',
  ok: '아크 없이 여닫았다.',
  earlySource: '아크는 없다. 하지만 열 때는 부하 쪽(DS2)이 먼저다.',
  earlyLoad: '아크는 없다. 하지만 넣을 때는 전원 쪽(DS1)이 먼저다.',
  backClose: '다른 단로기가 열려 있어 아크가 없었을 뿐이다.',
  lockOn: '인터록을 켰다. 차단기가 닫혀 있으면 단로기가 잠긴다.',
  lockOff: '인터록을 껐다. 차단기가 닫혀 있어도 단로기가 움직인다.',
};

/** 지금의 접점, 아크, 전류만으로 말하는 문장 */
export function stateText(b: Board): string {
  if (b.arc === 'ds1') return 'DS1의 아크로 전류가 이어진다. 전원 쪽이라 위험하다. CB를 연다.';
  if (b.arc === 'ds2') return 'DS2의 아크로 전류가 이어진다. CB를 열면 꺼진다.';
  if (flows(b)) return '셋이 모두 닫혀 부하에 전류가 흐른다.';
  const open = [!b.ds1 && 'DS1', !b.cb && 'CB', !b.ds2 && 'DS2'].filter(Boolean).join(', ');
  return `열린 것은 ${open}. 부하에 전류가 없다.`;
}

/** 그림 아래의 글: 방금 일어난 일과 지금의 상태. 처음 상태에서는 무엇을 할지 말한다 */
export function say(b: Board): string {
  return b.event ? `${EVENTS[b.event]} ${stateText(b)}` : `${stateText(b)} 단추로 하나씩 열어 보자.`;
}
