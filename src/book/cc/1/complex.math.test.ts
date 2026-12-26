import { describe, expect, it } from 'vitest';
import { addC, angleDeg, complex, DEG, divC, fromPolar, instantOf, magnitude, mulC } from './complex.math';

describe('복소수와 페이저', () => {
  it('곱은 크기를 곱하고 각을 더한다. 나눗셈은 거꾸로다', () => {
    const [a, b] = [complex(6, 8), complex(4, -3)];
    expect(magnitude(mulC(a, b))).toBeCloseTo(50);
    expect(angleDeg(mulC(a, b))).toBeCloseTo(angleDeg(a) + angleDeg(b));
    expect(divC(a, b).re).toBeCloseTo(0);
    expect(divC(a, b).im).toBeCloseTo(2);
  });
  it('페이저의 합은 순시값의 합과 같다', () => {
    const [a, b] = [fromPolar(100, 0), fromPolar(80, 75)];
    for (const wt of [0, 40, 130, 250].map((d) => d * DEG)) expect(instantOf(addC(a, b), wt)).toBeCloseTo(instantOf(a, wt) + instantOf(b, wt));
  });
  it('본문의 예: 3 A 와 90° 앞선 4 A', () => {
    const s = addC(fromPolar(3, 0), fromPolar(4, 90));
    expect(magnitude(s)).toBeCloseTo(5);
    expect(angleDeg(s)).toBeCloseTo(53.13, 2);
  });
});
