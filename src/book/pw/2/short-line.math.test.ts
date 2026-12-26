import { describe, expect, it } from 'vitest';
import { lineDrop, lineLoss, sendingEnd, stepUp } from './short-line.math';

describe('단거리 선로', () => {
  it('복소수로 셈한 송전단 전압과 같다', () => {
    for (const theta of [-60, -20, 0, 36.87, 60]) {
      const t = (-theta * Math.PI) / 180;
      const [ix, iy] = [100 * Math.cos(t), 100 * Math.sin(t)];
      const [x, y] = [13200 + 10 * ix - 20 * iy, 10 * iy + 20 * ix];
      const got = sendingEnd(13200, 100, 10, 20, theta);
      expect(got.Es).toBeCloseTo(Math.hypot(x, y), 6);
      expect(got.across).toBeCloseTo(y, 6);
    }
  });
  it('지상에서 어림식은 P(R + X tanθ)/V 와 같다', () => {
    const [V, I, th] = [20000, 144.3375673, 36.8698976];
    const P = Math.sqrt(3) * V * I * 0.8;
    expect(lineDrop(I, 2, 3, th)).toBeCloseTo((P * (2 + 3 * 0.75)) / V, 3);
    expect(lineDrop(I, 2, 3, th)).toBeCloseTo(850, 3);
    expect(lineLoss(I, 2)).toBeCloseTo((P * P * 2) / (V * V * 0.64), 1);
  });
  it('진상이면 강하가 음수가 될 수 있다', () => expect(lineDrop(100, 2, 4, -36.8698976)).toBeCloseTo(-138.564, 2));
});
describe('전압을 n 배로', () => {
  it('같은 전선, 같은 전력: 강하 1/n, 강하율과 손실률 1/n²', () => {
    const a = stepUp(2, 'same');
    expect([a.drop, a.dropRate, a.loss, a.lossRate]).toEqual([0.5, 0.25, 0.25, 0.25]);
  });
  it('같은 전력, 같은 손실률: 단면적 1/n²', () => {
    const a = stepUp(3, 'wire');
    expect(a.area).toBeCloseTo(1 / 9, 12);
    expect(a.lossRate).toBeCloseTo(1, 12);
  });
  it('같은 전선, 같은 손실률: 전력 n²', () => {
    const a = stepUp(3, 'power');
    expect(a.power).toBe(9);
    expect(a.lossRate).toBeCloseTo(1, 12);
  });
});
