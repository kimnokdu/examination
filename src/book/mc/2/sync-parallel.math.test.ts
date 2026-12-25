import { describe, expect, it } from 'vitest';
import text from './2-6.md?raw';
import { circulating, emfs, EVEN_EMF, lampVoltage, LOAD, PAIRS, power, size, split, waves } from './sync-parallel.math';

const RAD = Math.PI / 180;

describe('순환전류', () => {
  it('크기만 다르면 큰 쪽 기전력보다 90° 늦은 무효전류다(큰 쪽은 지상, 작은 쪽은 진상)', () => {
    const [a, b] = emfs('size', 0.2);
    const i = circulating(a, b);
    expect(i[0]).toBeCloseTo(0, 12);
    expect(i[1]).toBeCloseTo(-0.1, 12);
    expect(power(a, i).p).toBeCloseTo(0, 12);
    expect(power(a, i).q).toBeGreaterThan(0);
    expect(power(b, [-i[0], -i[1]]).q).toBeLessThan(0);
  });
  it('위상만 다르면 크기는 E sin(δ/2)/X 이고, 앞선 쪽이 E² sinδ/2X 를 내어 뒤진 쪽이 받는다', () => {
    for (const d of [-60, -30, 10, 30, 60]) {
      const [a, b] = emfs('phase', d);
      const i = circulating(a, b);
      expect(size(i)).toBeCloseTo(Math.abs(Math.sin((d * RAD) / 2)), 12);
      expect(i[1]).toBeCloseTo(0, 12);
      expect(power(a, i).p).toBeCloseTo(Math.sin(d * RAD) / 2, 12);
      expect(power(b, [-i[0], -i[1]]).p).toBeCloseTo(-Math.sin(d * RAD) / 2, 12);
    }
  });
  it('파형의 전류는 차전압을 따라 90° 늦다(기본파는 X, 5고조파는 5X)', () => {
    for (const kind of ['size', 'phase', 'shape'] as const) {
      const w = waves(kind, kind === 'phase' ? 30 : 0.2);
      for (const wt of [0.3, 1.1, 2.7]) {
        const slope = (w.current(wt + 1e-5) - w.current(wt - 1e-5)) / 2e-5;
        // 2X di/d(ωt) = e1 − e2
        expect(2 * slope).toBeCloseTo(w.e1(wt) - w.e2(wt), 6);
      }
    }
  });
});

describe('동기검정등', () => {
  it('맞으면 소등법은 모두 꺼지고, 회전등법은 하나만 꺼지고 둘은 √3이다', () => {
    for (const p of PAIRS.dark) expect(lampVoltage(0, p)).toBeCloseTo(0, 12);
    expect(PAIRS.rotate.map((p) => +lampVoltage(0, p).toFixed(6))).toEqual([0, +Math.sqrt(3).toFixed(6), +Math.sqrt(3).toFixed(6)]);
  });
  it('회전등은 들어올 쪽이 빠르면 3 → 1 → 2 의 차례로 가장 밝고, 느리면 거꾸로다', () => {
    const brightest = (deg: number) => PAIRS.rotate.findIndex((p) => Math.abs(lampVoltage(deg * RAD, p) - 2) < 1e-9) + 1;
    expect([60, 180, 300].map(brightest)).toEqual([3, 1, 2]);
    expect([-60, -180, -300].map(brightest)).toEqual([2, 1, 3]);
  });
});

describe('글의 회전등 차례', () => {
  it('그림의 결선으로 셈한 차례를 그대로 적었다', () => {
    // 등 1이 가장 밝은 때부터 1/3바퀴씩 가며 가장 밝은 등
    const order = (way: 1 | -1) => [0, 1, 2].map((n) => PAIRS.rotate.findIndex((p) => lampVoltage((180 + way * 120 * n) * RAD, p) > 2 - 1e-9) + 1).join(' → ');
    expect(text).toContain(`빠를 때 밝은 자리가 등 ${order(1)}으로 돌고, 느릴 때는 ${order(-1)}로 돈다`);
  });
});

describe('부하 분담', () => {
  it('두 몫의 합은 부하이고 1호기의 E = V + jXI 는 정한 값이다', () => {
    const [a, b] = split(0.8, 1.6);
    expect(a.p + b.p).toBeCloseTo(LOAD.p, 12);
    expect(a.q + b.q).toBeCloseTo(LOAD.q, 12);
    expect(a.e).toBeCloseTo(1.6, 12);
    expect(split(0.6, EVEN_EMF)[1].e).toBeCloseTo(EVEN_EMF, 12);
  });
  it('여자를 올리면 유효분은 그대로이고 무효분이 늘어 역률이 낮아진다', () => {
    const [low, high] = [split(0.6, EVEN_EMF)[0], split(0.6, EVEN_EMF * 1.1)[0]];
    expect(high.p).toBe(low.p);
    expect(high.q).toBeGreaterThan(low.q);
    expect(high.pf).toBeLessThan(low.pf);
    expect(high.delta).toBeLessThan(low.delta);
  });
  it('계자를 두고 원동기 입력을 올리면 상차각이 벌어지고 무효분은 조금 준다', () => {
    const [low, high] = [split(0.6, EVEN_EMF)[0], split(0.8, EVEN_EMF)[0]];
    expect(high.delta).toBeGreaterThan(low.delta);
    expect(high.q).toBeLessThan(low.q);
    expect(low.q - high.q).toBeLessThan(high.p - low.p);
  });
});
