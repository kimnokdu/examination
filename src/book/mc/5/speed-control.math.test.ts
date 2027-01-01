import { describe, expect, it } from 'vitest';
import { atFrequency, conductors, mmf, slipPower } from './speed-control.math';

describe('주파수 제어', () => {
  it('V/f 를 지키면 자속이 같고, 전압을 두면 주파수에 반비례한다', () => {
    expect(atFrequency(30, 'vf').flux).toBeCloseTo(1, 12);
    expect(atFrequency(30, 'fixed').flux).toBeCloseTo(2, 12);
    expect(atFrequency(90, 'vf').flux).toBeCloseTo(2 / 3, 12);
    expect(atFrequency(30, 'vf').Ns).toBe(900);
  });
  it('V/f 일정: 최대 토크는 저속에서 1차 저항 때문에 줄어든다. 정격 위에서는 더 줄어든다', () => {
    const T = (f: number) => atFrequency(f, 'vf').Tmax;
    expect(T(10)).toBeLessThan(T(30));
    expect(T(30)).toBeLessThan(T(60));
    expect(T(90)).toBeLessThan(T(60) * 0.6);
    /* 본문에 적은 값 */
    expect(T(45) / T(60)).toBeCloseTo(0.92, 2);
    expect(T(30) / T(60)).toBeCloseTo(0.79, 2);
  });
});

describe('극수 변환', () => {
  const changes = (p: 2 | 4) => Array.from({ length: 360 }, (_, i) => Math.sign(mmf(i + 0.5, p) || 0)).filter((v) => v !== 0).filter((v, i, a) => v !== a[(i + 1) % a.length]).length;
  it('자극의 수와 평균', () => {
    expect(changes(4)).toBe(4);
    expect(changes(2)).toBe(2);
    for (const p of [2, 4] as const) expect(Array.from({ length: 360 }, (_, i) => mmf(i + 0.5, p)).reduce((a, b) => a + b)).toBeCloseTo(0, 9);
  });
  it('기자력의 계단은 도체 자리에서만 생기고 방향이 전류와 맞는다', () => {
    /* 틈이 위에 있다. 나오는 도체(+1)를 오른쪽으로 지나면 위로 향하는 자계(N)가 는다 */
    for (const p of [2, 4] as const) for (const [at, dir] of conductors(p)) expect(mmf(at + 0.5, p) - mmf(at - 0.5, p)).toBe(dir);
  });
});

describe('슬립 전력', () => {
  it('보존: 전원에서 온 것 = 축 + 열', () => {
    for (const w of ['resistor', 'scherbius', 'kramer'] as const) {
      const q = slipPower(w, 0.3);
      expect(q.fromGrid).toBeCloseTo(q.shaft + q.heat, 12);
    }
    expect(slipPower('resistor', 0.3).efficiency).toBeCloseTo(0.7, 12);
    expect(slipPower('scherbius', 0.3).torque).toBeCloseTo(1, 12);
    expect(slipPower('kramer', 0.3).torque).toBeCloseTo(1 / 0.7, 12);
    expect(slipPower('kramer', 0.3).shaft).toBe(10);
  });
});
