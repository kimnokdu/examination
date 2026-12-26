import { describe, expect, it } from 'vitest';
import { COUNT, END, SHOTS, at, spans, type Fault } from './recloser.math';

const sweep = (kind: Fault) => Array.from({ length: 1401 }, (_, i) => ({ t: (i / 1400) * END, n: at(kind, (i / 1400) * END) }));

describe('리클로저와 섹셔널라이저', () => {
  it('섹셔널라이저는 고장전류가 흐르는 동안이나 전압이 있는 동안에는 열지 않는다', () => {
    const list = sweep('branch');
    const k = list.findIndex((x) => !x.n.sectionalizer);
    expect(k).toBeGreaterThan(0);
    expect(list[k].n).toMatchObject({ fault: false, recloser: false, count: COUNT });
    expect(list.at(-1)!.n).toMatchObject({ recloser: true, locked: false, trips: COUNT });
  });
  it('순간고장은 한 번 끊고 다시 넣으면 끝이다', () => {
    expect(at('passing', END)).toMatchObject({ recloser: true, sectionalizer: true, trips: 1, locked: false });
  });
  it('간선의 영구고장은 리클로저가 정해진 횟수를 끊고 잠긴다', () => {
    expect(at('trunk', END)).toMatchObject({ recloser: false, sectionalizer: true, trips: SHOTS, count: 0, locked: true });
  });
  it('구간이 빈틈 없이 이어지고 열린 동안에는 고장전류가 없다', () => {
    for (const kind of ['passing', 'branch', 'trunk'] as const) {
      const list = spans(kind);
      list.forEach((s, i) => { expect(s.t1).toBeGreaterThan(s.t0); if (i) expect(s.t0).toBeCloseTo(list[i - 1].t1); if (!s.closed) expect(s.fault).toBe(false); });
      expect(list.at(-1)!.t1).toBe(END);
    }
  });
});
