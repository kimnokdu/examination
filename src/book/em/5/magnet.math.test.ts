import { describe, expect, it } from 'vitest';
import { onAxis, type Vec } from './current.math';
import { BAR, HALF, KM, MU0, barB, barH, barReadout, dipoleHr, dipoleHt, dipoleU, energy, face, poleField, poleForce, polePotential, sheetU, torque } from './magnet.math';

describe('점자극과 쌍극자', () => {
  it('비례상수는 6.33e4, 힘은 상대의 자계에 자극을 곱한 값이다', () => {
    expect(KM / 6.33e4).toBeCloseTo(1, 2);
    expect(poleForce(2e-3, 4e-3, 0.2)).toBeCloseTo(4e-3 * poleField(2e-3, 0.2), 12);
  });
  it('자계는 자위가 줄어드는 비율이다', () => {
    const [M, r, th, d] = [5e-6, 0.2, 0.7, 1e-6];
    expect(-(dipoleU(M, r + d, th) - dipoleU(M, r - d, th)) / (2 * d)).toBeCloseTo(dipoleHr(M, r, th), 3);
    expect(-(dipoleU(M, r, th + d) - dipoleU(M, r, th - d)) / (2 * d * r)).toBeCloseTo(dipoleHt(M, r, th), 3);
    expect(-(polePotential(1e-3, r + d) - polePotential(1e-3, r - d)) / (2 * d)).toBeCloseTo(poleField(1e-3, r), 2);
  });
  it('먼 곳에서는 두 점자극의 합과 같다', () => {
    const [m, l, r] = [5e-4, 0.01, 0.2];
    const two = poleField(m, r - l / 2) - poleField(m, r + l / 2);
    expect(two / dipoleHr(m * l, r, 0)).toBeCloseTo(1, 2);
  });
  it('토크는 위치에너지가 늘어나는 비율이다', () => {
    const d = 1e-4;
    for (const deg of [0, 30, 90, 150]) expect((energy(3e-5, 1000, deg + d) - energy(3e-5, 1000, deg - d)) / ((2 * d * Math.PI) / 180)).toBeCloseTo(torque(3e-5, 1000, deg), 8);
    expect(energy(3e-5, 1000, 90)).toBeCloseTo(0, 12);
  });
  it('화면의 값: 힘 × 팔 = 토크, 끝값', () => {
    for (let deg = 0; deg <= 180; deg += 5) {
      const v = barReadout(deg);
      expect(Number(v.F) * Number(v.arm) * 10).toBeCloseTo(Number(v.T), 6);
      expect(Math.abs(Number(v.T) - 1000 * torque(BAR.m * BAR.l, BAR.H, deg))).toBeLessThan(0.16);
      expect(v.W).not.toBe('−0.0');
    }
    expect([barReadout(0).W, barReadout(90).W, barReadout(180).W]).toEqual(['−30.0', '0.0', '30.0']);
  });
});

describe('판자석', () => {
  const [I, a] = [2, 0.3];
  it('세기가 μ0 I 이면 축 위의 자계가 고리 전류와 같다', () => {
    const d = 1e-6;
    for (const x of [-0.5, -0.1, 0.05, 0.4, 2]) expect(-(sheetU(MU0 * I, a, x + d) - sheetU(MU0 * I, a, x - d)) / (2 * d)).toBeCloseTo(onAxis(I, a, x), 5);
  });
  it('면을 지나면 자위가 φ/μ0 만큼 뛴다', () => {
    expect(sheetU(MU0 * I, a, 1e-9) - sheetU(MU0 * I, a, -1e-9)).toBeCloseTo(I, 6);
    expect(sheetU(MU0 * I, a, 0.4)).toBeCloseTo(0.2, 12);
  });
});

describe('막대자석', () => {
  it('적분한 꼴이 잘게 나누어 더한 값과 같다', () => {
    const p: Vec = [0.5, 0.4, -0.2];
    const sum = [0, 0, 0];
    const n = 200;
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
      const r = [p[0] - (-HALF.a + ((i + 0.5) * 2 * HALF.a) / n), p[1] - 0.1, p[2] - (-HALF.c + ((k + 0.5) * 2 * HALF.c) / n)];
      const s = Math.hypot(...r);
      for (const j of [0, 1, 2]) sum[j] += (r[j] / s ** 3) * ((4 * HALF.a * HALF.c) / (n * n));
    }
    face(p, 0.1, HALF.a, HALF.c).forEach((v, j) => expect(v).toBeCloseTo(sum[j], 3));
  });
  it('속에서 H 는 N에서 S 쪽, B 는 S에서 N 쪽이다', () => {
    for (const y of [-0.8, 0, 0.8]) {
      expect(barH([0, y, 0])[1]).toBeLessThan(0);
      expect(barB([0, y, 0])[1]).toBeGreaterThan(0);
    }
  });
  it('B 의 수직 성분은 자극 면에서 이어지고 H 는 1 만큼 뛴다', () => {
    for (const y of [1, -1]) {
      const [a, b] = [[0.1, y - 1e-6, 0.05], [0.1, y + 1e-6, 0.05]] as Vec[];
      expect(barB(a)[1]).toBeCloseTo(barB(b)[1], 3);
      expect(Math.abs(barH(a)[1] - barH(b)[1])).toBeCloseTo(1, 3);
    }
  });
  it('먼 축 위에서는 모멘트가 부피인 쌍극자다', () => {
    const r = 20;
    const M = 4 * HALF.a * HALF.c * 2;
    expect(barH([0, r, 0])[1] / ((2 * M) / (4 * Math.PI * r ** 3))).toBeCloseTo(1, 2);
  });
});
