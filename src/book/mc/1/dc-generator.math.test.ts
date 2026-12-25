import { describe, expect, it } from 'vitest';
import { buildup, criticalResistance, noLoad, openEmf, RA, RATED, REACTION, regulation, RESIDUAL, RF, settleCurrent, shortingCurve, SLOPE, terminalVoltage, V0 } from './dc-generator.math';

describe('전압 확립', () => {
  it('포화곡선과 계자저항선이 만나는 점에서 멈춘다', () => {
    for (const r of [40, 50, 80, 150]) {
      const i = settleCurrent(r);
      expect(openEmf(i)).toBeCloseTo(r * i);
      const end = buildup(r, 1, false).at(-1)!;
      expect(Math.abs(end.e - r * i) / (r * i)).toBeLessThan(0.02);
    }
    expect(settleCurrent(RF) * RF).toBeCloseTo(V0);
  });
  it('저항이 임계저항보다 크거나 회전수가 모자라면 잔류전압 언저리에 머문다', () => {
    expect((openEmf(0.01) - RESIDUAL) / 0.01).toBeCloseTo(criticalResistance(), 1);
    expect(settleCurrent(80) * 80).toBeGreaterThan(80);
    expect(settleCurrent(130) * 130).toBeLessThan(25);
    expect(criticalResistance(0.6)).toBeCloseTo(60);
    expect(settleCurrent(80, 0.6) * 80).toBeLessThan(15);
  });
  it('계자가 거꾸로면 잔류전압보다 낮아진다', () => { const b = buildup(RF, 1, true); expect(b[0].e).toBe(RESIDUAL); expect(b.at(-1)!.e).toBeLessThan(2); });
});
describe('외부특성', () => {
  it('정격에서 분권은 100 V, 타여자는 그보다 덜 떨어진다', () => {
    expect(terminalVoltage('shunt', RATED.I)).toBeCloseTo(RATED.V, 0);
    for (const i of [5, 15, 30]) expect(terminalVoltage('separate', i)).toBeGreaterThan(terminalVoltage('shunt', i));
  });
  it('평복권은 무부하와 정격이 같고, 과복권은 오르고, 차동복권은 분권보다 많이 떨어진다', () => {
    expect(terminalVoltage('flat', RATED.I)).toBeCloseTo(noLoad('flat'), 2);
    expect(terminalVoltage('over', RATED.I)).toBeGreaterThan(noLoad('over') + 3);
    expect(terminalVoltage('differential', RATED.I)).toBeLessThan(terminalVoltage('shunt', RATED.I) - 3);
  });
  it('직권은 무부하에서 잔류전압뿐이고 부하와 함께 오른다', () => { expect(terminalVoltage('series', 0)).toBeCloseTo(RESIDUAL); expect(terminalVoltage('series', 20)).toBeGreaterThan(95); });
  it('직권은 포화하면 눕고 부하가 더 커지면 떨어진다', () => {
    const v = Array.from({ length: 41 }, (_, i) => terminalVoltage('series', i));
    const top = v.indexOf(Math.max(...v));
    expect(top).toBeGreaterThan(18); expect(top).toBeLessThan(30);
    expect(v[40]).toBeLessThan(v[top] - 3);
    expect(v[10] - v[0]).toBeGreaterThan(4 * (v[20] - v[10]));
  });
  it('막대가 닿는 전류에서는 모두 답이 있고, 매개로 그린 곡선과 같다', () => {
    for (const k of ['separate', 'shunt', 'series', 'flat', 'over', 'differential'] as const) for (let i = 0; i <= 30; i++) expect(Number.isFinite(terminalVoltage(k, i)), `${k} ${i}`).toBe(true);
    for (const k of ['shunt', 'differential'] as const) for (const { I, V } of shortingCurve(k).filter((q) => q.V > 95 && q.I <= 30)) expect(terminalVoltage(k, I)).toBeCloseTo(V, 1);
  });
  it('분권은 최대 전류를 지나면 되돌아와 단락에서는 잔류전압만큼만 흐른다', () => {
    const c = shortingCurve('shunt');
    expect(Math.max(...c.map((p) => p.I))).toBeGreaterThan(3 * RATED.I);
    // 잔류전압을 저항과 전기자 반작용이 나누어 쓴다
    expect(c.at(-1)!.I).toBeCloseTo(RESIDUAL / (RA + REACTION * SLOPE), 1);
    expect(c.at(-1)!.I).toBeLessThan(RATED.I);
  });
  it('전압변동률', () => expect(regulation(231, 220)).toBeCloseTo(5));
});
