import { describe, expect, it } from 'vitest';
import { gap, height, powerHeight, SPOTS } from './comm.math';

describe('통신선의 높이(KEC 362.2의 1, 2)', () => {
  it('도로, 철도, 보도교, 그 밖의 차례', () => {
    expect(SPOTS.map((s) => height('own', s))).toEqual([5, 6.5, 3, 3.5]);
    expect(SPOTS.map((s) => height('low', s))).toEqual([6, 6.5, 5, 5]);
    expect(SPOTS.map((s) => height('extra', s))).toEqual([6, 6.5, 5, 5]);
  });
  it('단서의 값. 단서가 없는 칸은 그대로다', () => {
    expect(SPOTS.map((s) => height('own', s, true))).toEqual([4.5, 6.5, 3, 3.5]);
    expect(SPOTS.map((s) => height('low', s, true))).toEqual([5, 6.5, 3, 3.5]);
    expect(SPOTS.map((s) => height('extra', s, true))).toEqual([6, 6.5, 4, 5]);
  });
  it('첨가 통신선이 전력선과 다른 곳은 보도교뿐이다', () => {
    for (const line of ['low', 'extra'] as const) expect(SPOTS.filter((s) => height(line, s) !== powerHeight(line, s))).toEqual(['bridge']);
  });
});

describe('통신선과 가공전선의 간격(KEC 362.2의 4)', () => {
  it('원칙과 단서', () => {
    const all = ['low', 'neutral', 'high', 'extra', 'multi'] as const;
    expect(all.map((p) => gap(p))).toEqual([0.6, 0.6, 0.6, 1.2, 0.75]);
    expect(all.map((p) => gap(p, true))).toEqual([0.3, 0.6, 0.3, 0.3, 0.3]);
  });
});
