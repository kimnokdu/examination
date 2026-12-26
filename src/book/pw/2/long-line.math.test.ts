import { describe, expect, it } from 'vitest';
import { distributed, totals } from './two-port.math';
import { BETA, climb, equivalentPi, genVoltage, naturalPower, operating, receiving, rise, riseApprox, selfExcites, shownPercent, size, voltageAt, Z0 } from './long-line.math';

describe('무손실 선로', () => {
  it('특성임피던스 400 Ω, 60 Hz 에서 1 km 에 0.072°', () => {
    expect(Z0).toBeCloseTo(400, 9);
    expect((BETA * 180) / Math.PI).toBeCloseTo(0.072, 9);
  });
  it('4단자정수는 cos βl, jZ0 sin βl, j sin βl/Z0', () => {
    const { Z, Y } = totals(400);
    const m = distributed(Z, Y);
    expect(m.A.re).toBeCloseTo(Math.cos(BETA * 400), 10);
    expect(m.B.im).toBeCloseTo(Z0 * Math.sin(BETA * 400), 7);
    expect(m.C.im).toBeCloseTo(Math.sin(BETA * 400) / Z0, 10);
  });
  it('송전단 전압은 언제나 1, 무부하는 수전단이 1/cos βl', () => {
    for (const k of [0, 0.5, 1, 2]) expect(size(500, 500, k)).toBeCloseTo(1, 12);
    expect(size(0, 500, 0)).toBeCloseTo(1 + rise(500), 12);
    expect(size(250, 500, 0)).toBeGreaterThan(1);
    expect(size(250, 500, 0)).toBeLessThan(size(0, 500, 0));
  });
  it('고유부하면 크기가 고르고 위상만 돈다', () => {
    for (const x of [0, 123, 456]) expect(size(x, 800, 1)).toBeCloseTo(1, 12);
    expect(Math.atan2(voltageAt(0, 800, 1).im, voltageAt(0, 800, 1).re)).toBeCloseTo(-BETA * 800, 9);
  });
  it('무거운 부하는 전압이 내려간다', () => {
    expect(size(0, 400, 2)).toBeLessThan(1);
  });
});

describe('페란티 현상', () => {
  it('거리의 제곱 어림: 300 km 에서 값의 오차는 0.2 % 안쪽, 600 km 에서는 훨씬 크다', () => {
    const err = (l: number) => 1 - (1 + riseApprox(l)) / (1 + rise(l));
    expect(err(300)).toBeGreaterThan(0);
    expect(err(300)).toBeLessThan(0.0045);
    expect(err(600)).toBeGreaterThan(0.05);
    expect(riseApprox(400) / riseApprox(200)).toBeCloseTo(4, 9);
  });
  it('본문의 예: 345 kV, 300 km', () => {
    expect(345 * (1 + rise(300))).toBeCloseTo(371.05, 1);
    expect(345 * (1 + riseApprox(300))).toBeCloseTo(369.5, 1);
  });
  it('분로리액터가 선로 충전용량의 절반이면 거의 오르지 않는다', () => {
    expect(receiving(400, 0)).toBeCloseTo(1 + rise(400), 12);
    expect(Math.abs(receiving(400, 0.5) - 1)).toBeLessThan(0.004);
  });
  it('등가 π회로의 벡터 E_s = E_r + jXI 가 고르게 퍼진 선로와 같다', () => {
    for (const l of [100, 300, 600]) for (const q of [0, 0.2, 0.5]) {
      const { x, cap, reactor } = equivalentPi(l, q);
      expect(receiving(l, q) * (1 - x * (cap - reactor))).toBeCloseTo(1, 12);
    }
  });
  it('화면의 E_r 에서 jXI 를 빼면 E_s 100 %', () => {
    for (let l = 100; l <= 600; l += 20) for (let q = 0; q <= 50; q += 5) {
      const s = shownPercent(l, q / 100);
      expect((Number(s.er) - Number(s.drop)).toFixed(1)).toBe('100.0');
      expect(Number(s.drop)).toBeGreaterThanOrEqual(0);
    }
    expect(shownPercent(600, 0)).toEqual({ er: '137.2', drop: '37.2', es: '100' });
  });
  it('고유송전용량', () => {
    expect(naturalPower(154, 400)).toBeCloseTo(59.29, 2);
  });
});

describe('자기여자', () => {
  it('선로가 작으면 잔류전압 근처, 크면 정격 가까이까지 오른다', () => {
    expect(operating(0.5, 1).v).toBeCloseTo(0.04, 6);
    expect(operating(1.2, 1).v).toBeGreaterThan(0.8);
    expect(operating(2, 1).v).toBeGreaterThan(1.2);
    expect(operating(-0.2, 1).v).toBe(0.02);
  });
  it('판정은 X_C 와 X_s 의 견줌: 경계의 앞뒤', () => {
    expect([0.95, 1, 1.05].map((q) => selfExcites(q, 1))).toEqual([false, true, true]);
    expect([1.9, 1.95, 2].map((q) => selfExcites(q, 2))).toEqual([false, false, true]);
    expect(selfExcites(150 / 100 - 0.5, 1)).toBe(true);
    expect(selfExcites(145 / 100 - 0.5, 1)).toBe(false);
  });
  it('차례를 밟아 가면 만나는 점에 닿는다', () => {
    for (const [q, n] of [[0.5, 1], [1.5, 1], [2, 2]]) {
      const end = climb(q, n, 300).at(-1)!;
      expect(end.v).toBeCloseTo(operating(q, n).v, 5);
      expect(genVoltage(operating(q, n).i, n)).toBeCloseTo(operating(q, n).v, 8);
    }
  });
  it('두 대를 나란히 하면 같은 선로에서 전압이 낮다', () => {
    expect(operating(1.5, 2).v).toBeLessThan(operating(1.5, 1).v / 5);
  });
});
