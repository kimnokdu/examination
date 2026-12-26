/**
 * 리클로저와 섹셔널라이저의 협조. 시간은 보기 좋게 정한 눈금이고 실제 초가 아니다.
 * 리클로저는 고장전류를 끊었다가 다시 넣기를 되풀이하고, 네 번째로 끊으면 열린 채 잠긴다.
 * 섹셔널라이저는 자기를 지난 고장전류가 끊긴 횟수를 세어, 정한 횟수가 되면 전압이 없는 동안 연다.
 */
export const SHOTS = 4;
export const COUNT = 3;
export type Fault = 'passing' | 'branch' | 'trunk';

/** 리클로저가 닫혀 고장전류가 흐르는 시간(앞 둘은 순시, 뒤 둘은 지연)과 열려 있는 시간 */
const ON = [1, 1, 2, 2];
const OFF = 1.2;
export const LEAD = 1;
export const END = 14;

export interface Span {
  t0: number;
  t1: number;
  /** 리클로저가 닫혀 있는가 */
  closed: boolean;
  /** 고장전류가 흐르는가 */
  fault: boolean;
}

export function spans(kind: Fault): Span[] {
  const out: Span[] = [{ t0: 0, t1: LEAD, closed: true, fault: false }];
  let t = LEAD;
  const push = (d: number, closed: boolean, fault: boolean) => { out.push({ t0: t, t1: t + d, closed, fault }); t += d; };
  // 순간고장은 첫 무전압 동안 사라지고, 분기선의 영구고장은 섹셔널라이저가 떼어 낼 때까지, 간선의 영구고장은 끝까지 남는다
  const trips = kind === 'passing' ? 1 : kind === 'branch' ? COUNT : SHOTS;
  for (let i = 0; i < trips; i++) {
    push(ON[i], true, true);
    if (i < SHOTS - 1) push(OFF, false, false);
  }
  out.push({ t0: t, t1: END, closed: kind !== 'trunk', fault: false });
  return out;
}

export interface Now {
  recloser: boolean;
  sectionalizer: boolean;
  fault: boolean;
  /** 고장전류를 끊은 횟수 */
  trips: number;
  /** 섹셔널라이저가 센 횟수 */
  count: number;
  locked: boolean;
}

export function at(kind: Fault, t: number): Now {
  const list = spans(kind);
  const i = Math.max(0, list.findIndex((s) => t < s.t1));
  const span = list[t >= END ? list.length - 1 : i];
  const done = list.filter((s) => s.fault && s.t1 <= t);
  const trips = done.length;
  // 섹셔널라이저는 분기선 고장의 전류만 본다(간선 고장은 섹셔널라이저의 전원 쪽이다)
  const count = kind === 'trunk' ? 0 : trips;
  // 정한 횟수를 다 세면 무전압 시간의 가운데에서 연다
  const last = kind === 'branch' ? done[COUNT - 1] : undefined;
  return {
    recloser: span.closed,
    sectionalizer: !(last && t >= last.t1 + OFF / 2),
    fault: span.fault,
    trips,
    count,
    locked: kind === 'trunk' && trips >= SHOTS,
  };
}

/** 그림에 고장 자리를 표시하는가: 고장이 난 뒤부터이고, 순간고장은 첫 차단과 함께 사라진다 */
export const faultShown = (kind: Fault, t: number) => t >= LEAD && (kind !== 'passing' || at(kind, t).trips === 0);
