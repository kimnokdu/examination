import { describe, expect, it } from 'vitest';
import { acSwitch, damping, rlcEnergy, rlcFree, rlcNumbers, rlcStep, roots } from './rlc.math';

/** L di/dt = e(t) − R i − v_C, C dv_C/dt = i 를 룽게-쿠타로 푼다 */
function solve(e: (t: number) => number, r: number, l: number, c: number | null, t: number, n = 6000) {
  const h = t / n;
  const f = (i: number, v: number, s: number) => [(e(s) - r * i - v) / l, c === null ? 0 : i / c];
  let [i, v, heat] = [0, 0, 0];
  for (let k = 0; k < n; k++) {
    const s = k * h;
    const a = f(i, v, s);
    const b = f(i + (h / 2) * a[0], v + (h / 2) * a[1], s + h / 2);
    const m = f(i + (h / 2) * b[0], v + (h / 2) * b[1], s + h / 2);
    const d = f(i + h * m[0], v + h * m[1], s + h);
    const next = i + (h / 6) * (a[0] + 2 * b[0] + 2 * m[0] + d[0]);
    v += (h / 6) * (a[1] + 2 * b[1] + 2 * m[1] + d[1]);
    heat += ((r * (i * i + next * next)) / 2) * h;
    i = next;
  }
  return { i, v, heat };
}

const [E, L, C] = [10, 10e-3, 100e-6];

describe('RLC 직류', () => {
  it('임계저항과 세 경우', () => {
    expect(rlcNumbers(12, L, C)).toMatchObject({ alpha: 600, w0: expect.closeTo(1000, 6), critical: expect.closeTo(20, 9) });
    expect(damping(12, L, C)).toBe('under');
    expect(damping(20, L, C)).toBe('critical');
    expect(damping(50, L, C)).toBe('over');
  });
  it.each([0, 4, 19.999999, 20, 20.000001, 21, 80])('R = %s Ω 에서 닫힌 식이 수치해와 같다', (r) => {
    for (const t of [0.4e-3, 3e-3, 17e-3]) {
      const got = rlcStep(E, r, L, C, t);
      const want = solve(() => E, r, L, C, t);
      expect(got.i).toBeCloseTo(want.i, 7);
      expect(got.vC).toBeCloseTo(want.v, 6);
    }
  });
  it('임계를 지나며 값이 이어진다', () => {
    for (const t of [1e-4, 1e-3, 5e-3, 20e-3]) {
      const at = rlcStep(E, 20, L, C, t).i;
      expect(rlcStep(E, 20 - 1e-6, L, C, t).i).toBeCloseTo(at, 6);
      expect(rlcStep(E, 20 + 1e-6, L, C, t).i).toBeCloseTo(at, 6);
      expect(at).toBeCloseTo((E / L) * t * Math.exp(-1000 * t), 9);
    }
  });
  it('근은 특성방정식을 만족한다', () => {
    for (const r of [4, 20, 50]) {
      for (const [a, b] of roots(r, L, C)) {
        expect((L * (a * a - b * b) + r * a + 1 / C) * C).toBeCloseTo(0, 6);
        expect((2 * L * a * b + r * b) * C).toBeCloseTo(0, 9);
      }
    }
  });
  it('R = 0 이면 콘덴서 전압이 2E 까지, 전류는 E√(C/L) 까지', () => {
    const half = Math.PI * Math.sqrt(L * C);
    expect(rlcStep(E, 0, L, C, half).vC).toBeCloseTo(2 * E, 9);
    expect(rlcStep(E, 0, L, C, half / 2).i).toBeCloseTo(E * Math.sqrt(C / L), 9);
    for (const t of [0.3e-3, 2e-3]) expect(rlcEnergy(E, 0, L, C, t).heat).toBeCloseTo(0, 9);
  });
  it('에너지: 전원이 준 일에서 남은 것을 뺀 값이 저항의 열이다', () => {
    const t = 2.7e-3;
    expect(rlcEnergy(E, 8, L, C, t).heat).toBeCloseTo(solve(() => E, 8, L, C, t).heat, 7);
  });
  it('전원 없이 처음 값만 있을 때', () => {
    expect(rlcFree(8, L, C, 3, 0.5, 0)).toEqual({ vC: 3, i: 0.5 });
  });
});

describe('교류를 넣은 과도현상', () => {
  const cases = [
    { name: 'RL', r: 1, l: 3.732, c: null },
    { name: 'RLC', r: 0.6, l: 1, c: 0.25 },
  ];
  it.each(cases)('$name: 합이 수치해와 같고 0에서 시작한다', ({ r, l, c }) => {
    for (const theta of [0, 1.1, 2.6]) {
      expect(acSwitch(r, l, c, theta, 0).total).toBeCloseTo(0, 12);
      for (const x of [0.8, 5, 14]) expect(acSwitch(r, l, c, theta, x).total).toBeCloseTo(solve((s) => Math.sin(s + theta), r, l, c, x).i, 7);
    }
  });
  it('RL 은 θ = φ 에서 과도분이 0 이다', () => {
    const { phi } = acSwitch(1, 1, null, 0, 0);
    for (const x of [0, 1, 4]) expect(Math.abs(acSwitch(1, 1, null, phi, x).transient)).toBeLessThan(1e-12);
  });
  it('그림의 세로 범위(정상분의 2.3배)를 넘지 않는다', () => {
    for (const { r, l, c } of cases) {
      for (let deg = 0; deg <= 180; deg += 5) {
        for (let k = 0; k <= 400; k++) {
          const s = acSwitch(r, l, c, (deg * Math.PI) / 180, (k / 400) * 6 * Math.PI);
          expect(Math.abs(s.total) / s.im).toBeLessThan(2.3);
        }
      }
    }
  });
  it('RLC 는 어느 θ 에서도 과도분이 남는다', () => {
    for (let deg = 0; deg < 360; deg += 5) {
      const big = Math.max(...Array.from({ length: 80 }, (_, k) => Math.abs(acSwitch(0.6, 1, 0.25, (deg * Math.PI) / 180, k * 0.1).transient)));
      expect(big).toBeGreaterThan(0.1);
    }
  });
});
