import { expect, it } from 'vitest';
import { paths, winding } from './winding.math';

it('모든 편을 한 번 거쳐 출발점으로 돌아온다', () => {
  for (const wave of [true, false]) {
    const { order, count, coil } = winding(wave);
    expect(new Set(order.slice(0, count)).size).toBe(count);
    expect(order[count]).toBe(0);
    expect(order[2]).toBe(wave ? 16 : 2);
    for (let i = 0; i < count; i++) {
      coil(order[i])[6].forEach((v,j) => expect(v).toBeCloseTo(coil(order[i+1])[0][j]));
    }
  }
});
it('도체와 전류의 합은 일정하고 한 길의 전압은 직렬 도체수에 비례한다', () => {
  for (const p of [2,4,6]) for (const wave of [true,false]) {
    const v = paths(p,wave);
    expect(v.current*v.a).toBe(120);
    expect(v.series*v.a).toBe(480);
    expect(v.voltage).toBeCloseTo(v.series*p*.3);
  }
});
