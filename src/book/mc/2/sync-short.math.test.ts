import { describe, expect, it } from 'vitest';
import { actingReactance, envelope, firstCurrent, GAP, impedanceAt, openCircuit, ratedShortField, saturationFactor, SHORT_AT, shortCircuit, shortWave, steadyCurrent } from './sync-short.math';

describe('단락비', () => {
  it('곡선은 정격전압을 I_f0 에서 지나고 처음에는 공극선을 따른다', () => {
    expect(openCircuit(1)).toBeCloseTo(1, 12);
    expect(openCircuit(0.1) / 0.1).toBeCloseTo(GAP, 3);
    expect(saturationFactor()).toBeCloseTo(0.1, 12);
  });
  it('두 계자전류의 비, 단락전류의 비, %Z 의 역수가 같다', () => {
    for (const K of [0.8, 1.25]) {
      expect(1 / ratedShortField(K)).toBeCloseTo(K, 12);
      expect(shortCircuit(ratedShortField(K), K)).toBeCloseTo(1, 12);
      expect(shortCircuit(1, K)).toBeCloseTo(K, 12);
      expect(100 / (100 * impedanceAt(1, K))).toBeCloseTo(K, 12);
    }
  });
  it('포화하지 않은 곳의 Z_s 가 포화한 값보다 크다', () => {
    expect(impedanceAt(0, 1.25)).toBeCloseTo(GAP * impedanceAt(1, 1.25), 12);
    for (let i = 0.2; i < 1.4; i += 0.2) expect(impedanceAt(i + 0.2, 1)).toBeLessThan(impedanceAt(i, 1));
  });
});

describe('돌발단락전류', () => {
  const f = { xl: 0.2, xa: 0.8 };
  it('처음은 누설리액턴스, 나중은 동기리액턴스가 막는다', () => {
    expect(envelope(0, f)).toBeCloseTo(firstCurrent(f), 12);
    expect(firstCurrent(f)).toBeCloseTo(5, 12);
    expect(envelope(100, f)).toBeCloseTo(steadyCurrent(f), 12);
    expect(actingReactance(0, f)).toBeCloseTo(f.xl, 12);
    expect(actingReactance(100, f)).toBeCloseTo(f.xl + f.xa, 12);
  });
  it('줄기만 하고, 단락 전에는 전류가 없다', () => {
    for (let n = 0; n < 10; n += 0.5) expect(envelope(n + 0.5, f)).toBeLessThan(envelope(n, f));
    expect(shortWave(SHORT_AT / 2, f)).toBe(0);
  });
});
