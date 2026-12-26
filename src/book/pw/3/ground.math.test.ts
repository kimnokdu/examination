import { describe, expect, it } from 'vitest';
import { addC, complex, divC, fromPolar, magnitude, mulC } from '../../cc/1/complex.math';
import { boosted, EMF, MODEL, residual, solve, type Earth } from './ground.math';

const ALL: Earth[] = ['none', 'solid', 'resistor', 'coil'];

describe('1선 지락', () => {
  it('평상시에는 대지전압이 모두 상전압이고 대지는 중성점 자리다', () => {
    for (const e of ALL) {
      const s = solve(e, false);
      s.volts.forEach((v) => expect(magnitude(v)).toBeCloseTo(1, 10));
      expect(magnitude(s.ground)).toBeCloseTo(0, 10);
      expect(magnitude(s.current)).toBeCloseTo(0, 10);
    }
  });
  it('지락상의 대지전압은 0이고, 지락전류는 중성점 전류와 충전전류의 합이다', () => {
    for (const e of ALL) {
      const s = solve(e, true);
      expect(magnitude(s.volts[0])).toBeCloseTo(0, 10);
      const sum = [s.neutral, ...s.cap].reduce(addC, complex(0));
      expect(sum.re).toBeCloseTo(s.current.re, 8);
      expect(sum.im).toBeCloseTo(s.current.im, 8);
    }
  });
  it('비접지는 √3배, 지락전류는 3ωCE (진상)', () => {
    const s = solve('none', true);
    expect(s.vb).toBeCloseTo(Math.sqrt(3), 2);
    expect(s.vc).toBeCloseTo(Math.sqrt(3), 2);
    expect(magnitude(s.current)).toBeCloseTo(1, 2);
    expect(s.current.im).toBeGreaterThan(0);
  });
  it('직접접지(X0 = 3X1)는 1.25배, 지락전류가 가장 크다', () => {
    const s = solve('solid', true);
    expect(s.vb).toBeCloseTo(1.25, 2);
    expect(s.vc).toBeCloseTo(s.vb, 2);
    for (const e of ['none', 'resistor', 'coil'] as const) expect(magnitude(solve(e, true).current)).toBeLessThan(magnitude(s.current));
  });
  it('저항접지는 건전상 둘이 다르고 지락전류가 그 사이다', () => {
    const s = solve('resistor', true);
    expect(Math.abs(s.vb - s.vc)).toBeGreaterThan(0.1);
    expect(magnitude(s.current)).toBeGreaterThan(10);
    expect(magnitude(s.current)).toBeLessThan(magnitude(solve('solid', true).current));
  });
  it('소호리액터는 지락전류 0, 건전상 √3배, 리액터 전류는 충전전류와 반대', () => {
    const s = solve('coil', true);
    expect(magnitude(s.current)).toBeCloseTo(0, 10);
    expect(s.vb).toBeCloseTo(Math.sqrt(3), 10);
    expect(magnitude(s.neutral)).toBeCloseTo(1, 10);
    expect(MODEL.xc).toBe(30);
  });
});

describe('잔류전압', () => {
  it('셋이 같으면 0, 식 √(ΣC² − ΣCC)/ΣC 와 같다', () => {
    expect(residual(0)).toBe(0);
    const [ca, cb, cc] = [1.25, 1, 1];
    const root = Math.sqrt(ca * (ca - cb) + cb * (cb - cc) + cc * (cc - ca)) / (ca + cb + cc);
    expect(residual(0.25)).toBeCloseTo(root, 12);
    const q = [ca, cb, cc].reduce((z, c, i) => addC(z, mulC(complex(c), EMF[i])), complex(0));
    expect(magnitude(q) / (ca + cb + cc)).toBeCloseTo(root, 12);
  });
  it('중성점의 마디 방정식을 그대로 풀어도 같다', () => {
    const [k, over, d] = [0.1, -0.2, 0.05];
    const sum = 3 + k;
    // ωC = 1. 리액터 1/(jωL) = −j(1 + over)·ΣC, 컨덕턴스 d·ΣC
    const y = complex(d * sum, sum - (1 + over) * sum);
    const src = mulC(complex(0, -k), fromPolar(1, 0));
    expect(magnitude(divC(src, y))).toBeCloseTo(boosted(k, over, d), 12);
  });
});
