import { describe, expect, it } from 'vitest';
import { LINE, START, flows, harmless, lock, operate, type Board, type Part } from './switching.math';

const PARTS: Part[] = ['ds1', 'cb', 'ds2'];
/** 처음에서 단추를 몇 번이든 눌러 닿는 모든 상태 */
function every(start: Board): Board[] {
  const key = (b: Board) => [b.ds1, b.cb, b.ds2, b.interlock, b.arc, b.burnt.join()].join();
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
    expect(b).toMatchObject({ ds2: true, note: 'blocked' });
  });
  it('권하는 차례(차단기, 부하 쪽, 전원 쪽)는 주의 없이 지나간다', () => {
    let b = START;
    for (const p of ['cb', 'ds2', 'ds1', 'ds1', 'ds2', 'cb'] as Part[]) {
      b = operate(b, p);
      expect(['cbOpen', 'cbClose', 'ok']).toContain(b.note);
    }
    expect(flows(b)).toBe(true);
    expect(operate(operate(START, 'cb'), 'ds1').note).toBe('earlySource');
  });
  it('인터록을 끄고 부하 전류를 단로기로 끊으면 아크가 이어지고, 차단기를 열면 꺼진다', () => {
    const b = operate(lock(START), 'ds2');
    expect(b).toMatchObject({ ds2: false, arc: 'ds2', note: 'arc' });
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
