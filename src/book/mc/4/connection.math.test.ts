import { describe, expect, it } from 'vitest';
import { N, abs, arg, ends, lineRatio, rot, shift, solve, sub, vBank, type C } from './connection.math';

const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];

describe('3상 결선', () => {
  it('Y결선: 선간전압은 상전압의 √3 배이고 30° 앞선다', () => {
    const { primary: p } = solve('YD');
    const line = sub(p[0], p[1]);
    const phase = sub(p[0], p[N]);
    expect(abs(line) / abs(phase)).toBeCloseTo(Math.sqrt(3), 12);
    expect(arg(line) - arg(phase)).toBeCloseTo(30, 9);
  });
  it('Δ결선: 선전류는 상전류의 √3 배이고 30° 뒤진다', () => {
    // 상전류 I_AB, I_BC, I_CA 는 120° 씩 뒤진다. 선전류 I_A = I_AB − I_CA
    const iab: C = [1, 0];
    const ica = rot(iab, -240);
    const ia = sub(iab, ica);
    expect(abs(ia)).toBeCloseTo(Math.sqrt(3), 12);
    expect(arg(ia)).toBeCloseTo(-30, 9);
    expect(ends('D', 2)).toEqual([2, 0]);
  });
  it('각변위와 2차 선간전압', () => {
    expect([shift('DD'), shift('YY'), shift('VV')]).toEqual([0, 0, 0]);
    expect(shift('DY')).toBeCloseTo(30, 9);
    expect(shift('YD')).toBeCloseTo(-30, 9);
    expect(lineRatio('DY')).toBeCloseTo(Math.sqrt(3), 12);
    expect(lineRatio('YD')).toBeCloseTo(1 / Math.sqrt(3), 12);
    for (const c of ['DD', 'YY', 'VV'] as const) expect(lineRatio(c)).toBeCloseTo(1, 12);
  });
  it('2차의 세 선간전압은 평형이다(합이 0, 크기가 같음)', () => {
    for (const c of ['DD', 'DY', 'YD', 'YY', 'VV'] as const) {
      const s = solve(c).secondary;
      const l = [sub(s[0], s[1]), sub(s[1], s[2]), sub(s[2], s[0])];
      expect(abs(add(add(l[0], l[1]), l[2]))).toBeCloseTo(0, 12);
      for (const v of l) expect(abs(v)).toBeCloseTo(abs(l[0]), 12);
    }
  });
  it('1차와 2차에서 같은 두 선을 함께 맞바꾸면 각변위의 앞뒤가 뒤집힌다', () => {
    expect(shift('YD', true)).toBeCloseTo(shift('DY'), 9);
    expect(shift('DY', true)).toBeCloseTo(shift('YD'), 9);
    expect(shift('DD', true)).toBe(0);
    expect(Math.abs(shift('DY') - shift('YD'))).toBeCloseTo(60, 9);
  });
  it('V결선의 출력, 이용률, 출력비', () => {
    const v = vBank(100);
    expect(v.power).toBeCloseTo(173.2, 1);
    expect(v.use).toBeCloseTo(v.power / 200, 12);
    expect(v.ratio).toBeCloseTo(v.power / 300, 12);
  });
});
