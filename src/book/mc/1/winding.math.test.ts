import { expect, it } from 'vitest';
import { paths, poleAt, POLE_ARC, POLES, SPAN, winding } from './winding.math';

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
it('첫 코일과 파권의 세 코일은 두 변이 반대 극성의 자극 밑에 있다', () => {
  for (const wave of [true, false]) {
    const { count, order } = winding(wave);
    const half = POLE_ARC * count / POLES / 2;
    const under = (slot: number) => {
      const k = Math.round(slot * POLES / count);
      expect(Math.abs(slot - poleAt(count, k))).toBeLessThan(half);
      return k % 2;
    };
    for (const i of order.slice(0, wave ? 3 : 1)) expect(under(i) + under(i + SPAN)).toBe(1);
    // 파권은 셋 모두 N극 밑에서 시작한다
    if (wave) for (const i of order.slice(0, 3)) expect(under(i)).toBe(0);
  }
});
