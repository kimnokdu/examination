import { describe, expect, it } from 'vitest';
import { arrowLength, ER, face, inserted, pull } from './pull.math';

describe('유전체를 끌어당기는 힘', () => {
  it('끝값', () => {
    expect(inserted(0)).toBe(0);
    expect(inserted(0.8)).toBe(1);
    expect(inserted(0.99)).toBe(1);
    expect(pull(0, 'V')).toMatchObject({ C: 1, F: 1, W: 1, work: 0, source: 0 });
    expect(pull(1, 'V')).toMatchObject({ C: ER, F: 0, W: ER, work: ER - 1, source: 2 * (ER - 1) });
    expect(pull(1, 'Q')).toMatchObject({ C: ER, F: 0, W: 0.25, work: 0.75, source: 0 });
  });
  it('다 들어가면 힘이 0이고 그 전까지는 남는다', () => {
    for (const s of ['Q', 'V'] as const) {
      expect(pull(1, s).F).toBe(0);
      expect(pull(0.999, s).F).toBeGreaterThan(0);
    }
    expect(pull(inserted(0.9), 'V').F).toBe(0);
  });
  it('힘 화살표의 길이는 힘에 비례하고 힘이 없으면 없다', () => {
    const a = pull(0.2, 'Q').F, b = pull(0.6, 'Q').F;
    expect(arrowLength(a) / arrowLength(b)).toBeCloseTo(a / b);
    expect(arrowLength(pull(1, 'V').F)).toBe(0);
  });
  it('힘을 길이에 대해 더하면 받은 일이다(두 전원 모두)', () => {
    for (const s of ['Q', 'V'] as const) {
      // 넣기 전의 에너지를 1로 보면 힘은 (ER − 1) × F
      let sum = 0;
      const n = 20000;
      for (let i = 0; i < n; i++) sum += ((ER - 1) * pull((i + 0.5) / n, s).F) / n;
      expect(pull(1, s).work).toBeCloseTo(sum, 2);
    }
  });
  it('전원이 준 일은 저장 에너지의 변화와 받은 일의 합이다', () => {
    for (let x = 0; x <= 1; x += 0.05) for (const s of ['Q', 'V'] as const) {
      const v = pull(x, s);
      expect(v.dW + v.work).toBeCloseTo(v.source, 9);
    }
  });
});

describe('경계면의 힘', () => {
  it('늘 유전율이 큰 쪽에서 작은 쪽으로 민다', () => {
    for (const kind of ['perp', 'para'] as const) for (let a = 1; a <= 8; a++) for (let b = 1; b <= 8; b++) {
      const { net } = face(kind, a, b);
      expect(Math.sign(net)).toBe(Math.sign(a - b));
    }
  });
  it('경계를 조금 옮길 때의 에너지 변화와 같다', () => {
    const [d, t, h] = [1, 0.4, 1e-6];
    const [a, b] = [5, 2];
    // 수직(전하 일정): 두 층이 직렬. 힘 = −dW/dt
    const series = (x: number) => x / a + (d - x) / b;
    expect(face('perp', a, b).net).toBeCloseTo(-(series(t + h) - series(t - h)) / (2 * h), 2);
    // 평행(전압 일정): 두 부분이 병렬. 힘 = +dW/dt
    const par = (x: number) => a * x + b * (d - x);
    expect(face('para', a, b).net).toBeCloseTo((par(t + h) - par(t - h)) / (2 * h), 6);
  });
});
