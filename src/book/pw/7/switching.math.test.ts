import { describe, expect, it } from 'vitest';
import { LINE, START, flows, harmless, lock, operate, say, stateText, type Board, type Part } from './switching.math';

const PARTS: Part[] = ['ds1', 'cb', 'ds2'];
/** 처음에서 단추를 몇 번이든 눌러 닿는 모든 상태 */
function every(start: Board): Board[] {
  const key = (b: Board) => [b.ds1, b.cb, b.ds2, b.interlock, b.arc, b.burnt.join(), b.event].join();
  const seen = new Map([[key(start), start]]);
  for (const b of seen.values()) for (const next of [...PARTS.map((p) => operate(b, p)), lock(b)]) if (!seen.has(key(next))) seen.set(key(next), next);
  return [...seen.values()];
}

describe('단로기와 차단기', () => {
  it('아크는 열린 단로기에서만 나고, 차단기가 닫혀 전류가 이어지는 동안뿐이다', () => {
    const all = every(START);
    expect(all.some((b) => b.arc)).toBe(true);
    for (const b of all.filter((x) => x.arc)) {
      expect(b[b.arc!]).toBe(false);
      expect(b.cb).toBe(true);
      expect(flows(b)).toBe(true);
    }
  });
  it('인터록을 켠 채로는 어떤 차례로 눌러도 아크가 없고 접점이 상하지 않는다', () => {
    let list = [START];
    const seen = new Set<string>();
    while (list.length) list = list.flatMap((b) => PARTS.map((p) => operate(b, p))).filter((b) => {
      const k = [b.ds1, b.cb, b.ds2].join();
      expect(b.arc).toBeNull();
      expect(b.burnt).toEqual([]);
      return !seen.has(k) && seen.add(k);
    });
    expect(seen.size).toBe(8);
  });
  it('차단기가 닫혀 있으면 인터록이 단로기를 막고 자리는 그대로다', () => {
    const b = operate(START, 'ds2');
    expect(b).toMatchObject({ ds2: true, event: 'blocked' });
  });
  it('권하는 차례(차단기, 부하 쪽, 전원 쪽)는 주의 없이 지나간다', () => {
    let b = START;
    for (const p of ['cb', 'ds2', 'ds1', 'ds1', 'ds2', 'cb'] as Part[]) {
      b = operate(b, p);
      expect(['cbCut', 'cbDead', 'cbClose', 'ok']).toContain(b.event);
    }
    expect(flows(b)).toBe(true);
    expect(operate(operate(START, 'cb'), 'ds1').event).toBe('earlySource');
  });
  it('인터록을 끄고 부하 전류를 단로기로 끊으면 아크가 이어지고, 차단기를 열면 꺼진다', () => {
    const b = operate(lock(START), 'ds2');
    expect(b).toMatchObject({ ds2: false, arc: 'ds2', event: 'cut' });
    expect(flows(b)).toBe(true);
    const c = operate(b, 'cb');
    expect(c.arc).toBeNull();
    expect(flows(c)).toBe(false);
  });
  it('나란한 길이 있거나 한쪽이 죽어 있으면 단로기를 여닫아도 된다', () => {
    const ends = { ...LINE, by: ['S', 'L'] as const };
    const all = { ds1: true, cb: true, ds2: true, by: false };
    expect(harmless(ends, all, 'by')).toBe(true);
    expect(harmless(ends, all, 'ds2')).toBe(false);
    expect(harmless(ends, { ...all, by: true }, 'ds2')).toBe(true);
    expect(harmless(ends, { ...all, cb: false }, 'ds1')).toBe(true);
  });
});

describe('그림 아래의 글', () => {
  // 처음 상태에서 단추(DS1, CB, DS2, 인터록)를 눌러 닿는 모든 상태와, 거기서 누르는 모든 단추
  const all = every(START);
  const moves = all.flatMap((from) => [...PARTS.map((p) => ({ from, to: operate(from, p), press: p as Part | 'lock' })), { from, to: lock(from), press: 'lock' as const }]);

  it('상태의 문장은 접점, 아크, 전류와 맞는다', () => {
    expect(all.length).toBeGreaterThan(70);
    for (const b of all) {
      const text = stateText(b);
      expect(say(b)).toContain(text);
      // 좁은 화면에서 다섯 줄을 넘지 않아 단추 아래가 덜 오르내린다
      expect(say(b).length).toBeLessThan(80);
      expect(text.includes('전류가 흐른다') || text.includes('전류가 이어진다')).toBe(flows(b));
      expect(text.includes('전류가 없다')).toBe(!flows(b));
      expect(text.includes('모두 닫혀')).toBe(!b.arc && b.ds1 && b.cb && b.ds2);
      expect(text.includes('아크')).toBe(b.arc !== null);
      if (b.arc) expect(text).toContain(`${b.arc.toUpperCase()}의 아크`);
      if (!flows(b)) {
        const open = text.slice(0, text.indexOf('.'));
        for (const p of PARTS) expect(open.includes(p === 'cb' ? 'CB' : p.toUpperCase())).toBe(!b[p]);
      }
    }
  });
  it('일의 문장은 누르기 앞뒤의 상태와 맞고, 처음 상태의 글은 처음에만 나온다', () => {
    for (const { from, to, press } of moves) {
      const same = from.ds1 === to.ds1 && from.cb === to.cb && from.ds2 === to.ds2 && from.arc === to.arc;
      const e = to.event!;
      expect(e).not.toBeNull();
      expect(say(to)).not.toContain('하나씩 열어 보자');
      if (e === 'blocked') expect([same, to.cb, to.interlock]).toEqual([true, true, true]);
      if (e === 'busy') expect(same && to.arc !== null && to.arc !== press).toBe(true);
      if (e === 'cut') expect([from.arc, to.arc, flows(to)]).toEqual([null, press, true]);
      if (e === 'make') expect([flows(from), flows(to), to.burnt.includes(press as 'ds1')]).toEqual([false, true, true]);
      if (e === 'rejoin') expect([from.arc, to.arc, to.burnt.includes(press as 'ds1')]).toEqual([press, null, true]);
      if (e === 'cbCut') expect([press, from.arc, flows(from), flows(to)]).toEqual(['cb', null, true, false]);
      if (e === 'cbQuench') expect([press, from.arc !== null, to.arc, flows(to)]).toEqual(['cb', true, null, false]);
      if (e === 'cbDead') expect([press, from.arc, flows(from), flows(to)]).toEqual(['cb', null, false, false]);
      if (e === 'cbClose') expect([press, to.cb]).toEqual(['cb', true]);
      if (e === 'ok' || e === 'earlySource' || e === 'earlyLoad' || e === 'backClose') {
        expect([to.arc, flows(from), flows(to), from.burnt.length === to.burnt.length]).toEqual([null, false, false, true]);
        expect(to.cb).toBe(e === 'backClose');
      }
      if (e === 'lockOn' || e === 'lockOff') expect([press, same, to.interlock]).toEqual(['lock', true, e === 'lockOn']);
    }
    // 전류가 처음부터 없던 차단기를 열면 끊었다고 하지 않는다
    let b = START;
    for (const p of ['cb', 'ds2', 'ds1', 'cb', 'cb'] as Part[]) b = operate(b, p);
    expect(say(b)).toContain('끊을 전류는 없었다');
    expect(say(START)).toContain('하나씩 열어 보자');
  });
});
