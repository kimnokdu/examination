import { describe, it, expect } from 'vitest';
import {
  arresterVoltage, bellLoad, bundledLine, bundleRadius, equivalentSpacing, hydroPower, petersen, sparkTime, spreadForTotal, spreadLoads, surgeWave, totalPeak, transferPower, voltageDrop,
} from '../math/pw';

describe('등가선간거리', () => {
  it('수평 2, 2, 4 m → 2.52 m', () => expect(equivalentSpacing(2, 2, 4)).toBeCloseTo(2.52, 2));
  it('정삼각형이면 간격 그대로', () => expect(equivalentSpacing(3, 3, 3)).toBeCloseTo(3, 12));
});

describe('복도체', () => {
  it('등가 반지름: 2도체 √(r·s), 정사각형 4도체 ⁴√(r·s·s·√2s)', () => {
    expect(bundleRadius(1, 1.5, 40)).toBeCloseTo(1.5, 12);
    expect(bundleRadius(2, 1.5, 40)).toBeCloseTo(Math.sqrt(60), 12);
    expect(bundleRadius(4, 1.5, 40)).toBeCloseTo((1.5 * 40 * 40 * Math.hypot(40, 40)) ** 0.25, 12);
  });
  it('단도체: L = 0.05 + 0.4605 log(D/r), C = 0.02413 / log(D/r)', () => {
    const { L, C, corona, power } = bundledLine(1);
    expect(L).toBeCloseTo(0.05 + 0.4605 * Math.log10(800 / 1.5), 12);
    expect(C).toBeCloseTo(0.02413 / Math.log10(800 / 1.5), 12);
    expect([corona, power]).toEqual([1, 1]);
  });
  it('소도체가 늘수록 L 은 줄고 C·코로나 임계전압·송전용량은 커진다', () => {
    const lines = [1, 2, 3, 4].map((n) => bundledLine(n));
    for (const key of ['C', 'corona', 'power'] as const) {
      for (let i = 1; i < 4; i++) expect(lines[i][key]).toBeGreaterThan(lines[i - 1][key]);
    }
    for (let i = 1; i < 4; i++) expect(lines[i].L).toBeLessThan(lines[i - 1].L);
  });
});

describe('소호리액터', () => {
  it('공진값이면 I_L = I_C 이고 지락전류 0', () => expect(petersen(1)).toEqual({ il: 1, ig: 0 }));
  it('L 이 작으면 과보상(−), 크면 부족보상(+)', () => {
    expect(petersen(0.5)).toEqual({ il: 2, ig: -1 });
    expect(petersen(3).il).toBeCloseTo(1 / 3, 12);
    expect(petersen(3).ig).toBeCloseTo(2 / 3, 12);
  });
});

describe('전압강하', () => {
  it('100 A, 10 + j20 Ω, 역률 0.8 → 한 상 2,000 V, 선간 3,464 V', () => {
    const v = voltageDrop(100, 10, 20, 0.8);
    expect(v.ir).toBeCloseTo(800, 9);
    expect(v.ix).toBeCloseTo(1200, 9);
    expect(v.perPhase).toBeCloseTo(2000, 9);
    expect(Math.round(v.line)).toBe(3464);
  });
  it('역률 0.6 (cos 과 sin 을 바꾼 값) → 3,810 V', () => expect(Math.round(voltageDrop(100, 10, 20, 0.6).line)).toBe(3810));
  it('역률 1 이면 X 항이 없다', () => expect(voltageDrop(100, 10, 20, 1).ix).toBe(0));
});

describe('송전전력', () => {
  it.each([[30, 237.2], [60, 410.8], [90, 474.3]])('154 kV, 50 Ω, δ = %s° → %s MW', (d, mw) => {
    expect(transferPower(154, 154, 50, d)).toBeCloseTo(mw, 1);
  });
});

describe('하루 부하 곡선', () => {
  const peaks = [50, 30, 20];
  it('각 부하의 최대값은 자기 최대 시각에서 나온다', () => expect(bellLoad(9, { peak: 30, at: 9 })).toBe(30));
  it('모두 같은 시각이면 합성 최대 = 100', () => {
    const t = totalPeak(spreadLoads(peaks, 0));
    expect(t.value).toBeCloseTo(100, 9);
    expect(t.at).toBeCloseTo(14, 9);
  });
  it('시각 차를 벌리면 합성 최대가 80 이 되는 곳이 있다', () => {
    const d = spreadForTotal(peaks, 80);
    expect(d).toBeGreaterThan(2);
    expect(d).toBeLessThan(4);
    expect(totalPeak(spreadLoads(peaks, d)).value).toBeCloseTo(80, 3);
  });
});

describe('피뢰기', () => {
  it('서지 파형은 0 에서 시작하고 최대값이 1 이다', () => {
    expect(surgeWave(0)).toBe(0);
    expect(Math.max(...Array.from({ length: 601 }, (_, i) => surgeWave(i / 10)))).toBeCloseTo(1, 4);
  });
  it('방전개시 시각에 서지가 방전개시전압에 닿는다', () => {
    const t = sparkTime(1.8, 0.72);
    expect(t).toBeGreaterThan(0);
    expect(1.8 * surgeWave(t)).toBeCloseTo(0.72, 9);
  });
  it('방전개시전압을 넘지 않고, 방전한 뒤에는 제한전압 이하로 눌린다', () => {
    const v = Array.from({ length: 601 }, (_, i) => arresterVoltage(i / 10, 1.8, 0.72, 0.6));
    expect(Math.max(...v)).toBeLessThanOrEqual(0.72);
    expect(v[30]).toBeCloseTo(0.6, 9);
    expect(v[600]).toBeLessThan(0.6);
  });
  it('서지가 방전개시전압보다 낮으면 그대로 지나간다', () => {
    expect(arresterVoltage(5, 0.5, 0.72, 0.6)).toBeCloseTo(0.5 * surgeWave(5), 12);
  });
});

describe('수력 출력', () => {
  it('9.8 × 20 × 50 × 0.8 = 7,840 kW', () => {
    expect(hydroPower(20, 50)).toBeCloseTo(9800, 6);
    expect(hydroPower(20, 50, 0.8)).toBeCloseTo(7840, 6);
  });
});
