import { describe, expect, it } from 'vitest';
import { coordinate, DEVICES, heat, limitTime, shownRatio, shownTime, trace } from './overcurrent.math';

describe('과부하 보호의 협조(212.4.1)', () => {
  it('허용전류 34 A 의 전선에 32 A: 배선차단기는 되고 퓨즈는 안 된다', () => {
    expect(coordinate(25, 32, 34, 'home')).toEqual({ i2: 46.4, limit: 49.3, load: true, wire: true, over: true });
    expect(coordinate(25, 32, 34, 'industrial').over).toBe(true);
    expect(coordinate(25, 32, 34, 'fuse')).toMatchObject({ i2: 51.2, over: false });
  });
  it('정격이 허용전류 이하이면 배선차단기는 둘째 식이 저절로 맞는다', () => {
    for (let n = 16; n <= 63; n++) for (const d of ['industrial', 'home'] as const) expect(coordinate(n, n, n, d).over).toBe(true);
    expect(coordinate(32, 32, 32, 'fuse').over).toBe(false);
    expect(1.45 / DEVICES.fuse.factor).toBeCloseTo(0.906, 3);
  });
});

describe('단락(식 212.5-1)', () => {
  it('화면의 시간과 배수가 판정과 같은 말을 한다', () => {
    for (const s of [10, 16, 25]) for (let i = 500; i <= 3000; i += 100) for (let k = 1; k <= 50; k++) {
      const off = k / 10, t = limitTime(s, i), r = shownRatio(heat(off, off, s, i));
      expect(off <= shownTime(t), `${s} ${i} ${off}`).toBe(off <= t);
      expect(r > 1, `${s} ${i} ${off}`).toBe(off > t);
    }
  });
  it('그림의 처음 값 10 mm², 800 A 는 2.06초, 3000 A 는 0.14초', () => {
    expect(shownTime(limitTime(10, 800))).toBe(2.06);
    expect(shownTime(limitTime(10, 3000))).toBe(0.14);
  });
  it('선은 축 끝(2배)에서 잘려 이어지고, 넘었는지를 알린다', () => {
    const over = trace(5, 2.5, 10, 3000);
    expect(over.level).toBeCloseTo(2);
    expect(over.rise).toBeCloseTo(2 * limitTime(10, 3000));
    expect(over.out).toBe(true);
    expect(trace(3, 1.5, 10, 800)).toMatchObject({ rise: 1.5, out: false });
  });
  it('10 mm², 2300 A 는 0.25초', () => expect(limitTime(10, 2300)).toBeCloseTo(0.25));
  it('한계 시간에 I²t 가 (kS)² 가 되고, 끊은 뒤에는 늘지 않는다', () => {
    const t = limitTime(4, 900);
    expect(heat(t, 5, 4, 900)).toBeCloseTo(1);
    expect(heat(3, t / 2, 4, 900)).toBeCloseTo(0.5);
  });
});
