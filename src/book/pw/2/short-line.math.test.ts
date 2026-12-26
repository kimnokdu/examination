import { describe, expect, it } from 'vitest';
import { lineDrop, lineLoss, NOTE, rowsOf, sendingEnd, stepUp, type Keep, type Row } from './short-line.math';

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

/** 전류와 단면적에서 따로 셈한 배수: 20 kV, 1000 kW, 선 하나 2 Ω, 역률 0.8 의 선로 */
function physical(n: number, keep: Keep) {
  const [V0, P0, R0, pf] = [20000, 1e6, 2, 0.8];
  const run = (V: number, P: number, A: number) => {
    const I = P / (Math.sqrt(3) * V * pf);
    const IR = I * (R0 / A);
    const loss = 3 * I * IR;
    return { power: P, area: A, rDrop: IR, rDropRate: IR / V, loss, lossRate: loss / P };
  };
  const base = run(V0, P0, 1);
  const now = keep === 'same' ? run(n * V0, P0, 1) : keep === 'wire' ? run(n * V0, P0, 1 / (n * n)) : run(n * V0, n * n * P0, 1);
  return Object.fromEntries(Object.keys(base).map((k) => [k, now[k as keyof typeof now] / base[k as keyof typeof base]]));
}

describe('막대와 글의 배수', () => {
  /** 글의 말, 그 말이 가리키는 막대, n 의 지수 */
  const CLAIMS: Record<Keep, [string, Row, number][]> = {
    same: [['강하는 1/n,', 'drop', -1], ['강하율과 손실률은 1/n²', 'dropRate', -2], ['강하율과 손실률은 1/n²', 'lossRate', -2]],
    wire: [['단면적을 1/n²', 'area', -2], ['손실률이 같다', 'lossRate', 0], ['저항 강하 IR 은 n 배', 'rDrop', 1]],
    power: [['전력이 n² 배', 'power', 2], ['강하는 n 배', 'drop', 1], ['강하율은 그대로', 'dropRate', 0], ['손실률을 그대로', 'lossRate', 0]],
  };
  it('세 조건마다 글과 막대가 같고, 저항 몫은 전류와 단면적에서 셈한 값과 같다', () => {
    for (const keep of ['same', 'wire', 'power'] as const) for (const n of [0.5, 1, 2, 3, 4]) {
      const v = stepUp(n, keep);
      for (const [words, row, k] of CLAIMS[keep]) {
        expect(NOTE[keep]).toContain(words);
        expect(rowsOf(keep)).toContain(row);
        expect(v[row]).toBeCloseTo(n ** k, 10);
      }
      const real = physical(n, keep);
      for (const key of ['power', 'area', 'rDrop', 'rDropRate', 'loss', 'lossRate'] as const) expect(v[key]).toBeCloseTo(real[key], 10);
      for (const row of rowsOf(keep)) expect(v[row]).not.toBeNull();
    }
  });
  it('전선을 바꾸면 전체 강하의 배수는 R:X 에 달려 있어 보이지 않는다', () => {
    const ratio = (R: number, X: number) => lineDrop(50, 4 * R, X, 37) / lineDrop(100, R, X, 37);
    expect(Math.abs(ratio(10, 1) - ratio(1, 10))).toBeGreaterThan(0.5);
    expect(stepUp(2, 'wire').drop).toBeNull();
    expect(rowsOf('wire')).not.toContain('drop');
  });
  it('어림과 실제의 부호가 갈리는 자리가 있다', () => {
    const a = sendingEnd(13200, 100, 10, 20, -30);
    expect(a.along).toBeLessThan(0);
    expect(a.exact).toBeGreaterThan(0);
  });
});
