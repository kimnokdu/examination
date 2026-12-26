import { harmless, reach, type Ends } from './switching.math';

/** 전원 S - DS1 - A - 차단기 - B - DS2 - 부하 L, 그리고 S 와 L 을 곧바로 잇는 바이패스 단로기 */
export const BYPASS: Ends = { ds1: ['S', 'A'], cb: ['A', 'B'], ds2: ['B', 'L'], by: ['S', 'L'] };
export type Closed = { ds1: boolean; cb: boolean; ds2: boolean; by: boolean };

export const NORMAL: Closed = { ds1: true, cb: true, ds2: true, by: false };
/** 차단기를 떼어 점검하고 되돌리는 차례. 한 번에 하나씩 여닫는다 */
export const ORDER: readonly (keyof Closed)[] = ['by', 'cb', 'ds2', 'ds1', 'ds1', 'ds2', 'cb', 'by'];

/** 차례대로 k 번 여닫은 뒤의 상태 */
export const after = (k: number): Closed => ORDER.slice(0, k).reduce((s, id) => ({ ...s, [id]: !s[id] }), NORMAL);

/** k 번째(1부터) 조작이 아크 없이 되는가. 차단기는 언제나 전류를 끊을 수 있다 */
export const safe = (k: number) => ORDER[k - 1] === 'cb' || harmless(BYPASS, after(k - 1), ORDER[k - 1]);

export function state(s: Closed) {
  const live = reach(BYPASS, s, 'S');
  return {
    fed: live.has('L'),
    /** 살아 있는(전압이 걸린) 점 */
    live: { A: live.has('A'), B: live.has('B'), L: live.has('L') },
    /** 전류가 흐르는 길 */
    main: s.ds1 && s.cb && s.ds2,
    bypass: s.by,
  };
}
