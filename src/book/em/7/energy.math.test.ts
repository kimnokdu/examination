import { describe, expect, it } from 'vitest';
import { coupling } from './mutual.math';
import { at, density, FINAL, HALF, pairEnergy, RL, shown, stored, TAU } from './energy.math';

describe('코일의 에너지', () => {
  it('전원이 준 에너지, 저항의 열, 코일의 에너지를 전류에서 다시 더한 것과 같다', () => {
    let [source, heat] = [0, 0];
    const n = 20000;
    const dx = (2 * HALF) / n;
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) * dx;
      const { i, on } = at(x);
      source += (on ? RL.V : 0) * i * dx * TAU;
      heat += RL.R * i * i * dx * TAU;
      const now = at((k + 1) * dx);
      expect(now.source).toBeCloseTo(source, 2);
      expect(now.heat).toBeCloseTo(heat, 2);
      expect(now.heat + now.coil).toBeCloseTo(now.source, 9);
    }
    expect(stored(RL.L, FINAL)).toBe(4);
  });
  it('화면의 수는 늘 더해서 맞고, 전원과 열은 줄지 않는다', () => {
    let last = shown(0);
    for (let k = 1; k <= 4000; k++) {
      const x = (2 * HALF * k) / 4000;
      const now = shown(x);
      expect(now.heat + now.coil).toBeCloseTo(now.source, 9);
      expect(now.heat).toBeGreaterThanOrEqual(last.heat);
      expect(now.source).toBeGreaterThanOrEqual(last.source);
      expect(Math.abs(now.source - at(x).source)).toBeLessThan(0.11);
      expect(Math.abs(now.coil - at(x).coil)).toBeLessThan(0.051);
      last = now;
    }
  });
  it('두 코일의 에너지는 어느 쪽 전류를 먼저 올려도 같고, k ≤ 1 이면 음수가 아니다', () => {
    const [L1, L2, M] = [0.2, 0.5, 0.1];
    // 전류를 (0,0) → (2,0) → (2,1) 로 올리며 v·i 를 더한다
    const path = stored(L1, 2) + (stored(L2, 1) + M * 2 * 1);
    expect(pairEnergy(L1, L2, M, 2, 1)).toBeCloseTo(path, 12);
    expect(pairEnergy(L1, L2, M, 2, 1)).toBeCloseTo(0.85, 12);
    expect(pairEnergy(L1, L2, -M, 2, 1)).toBeCloseTo(0.45, 12);
    const most = Math.sqrt(L1 * L2);
    for (let a = -3; a <= 3; a += 0.25) expect(pairEnergy(L1, L2, -most, a, 1)).toBeGreaterThanOrEqual(-1e-12);
  });
  it('에너지 밀도는 B H / 2 다', () => {
    const [mus, H] = [500, 800];
    const B = 4e-7 * Math.PI * mus * H;
    expect(density(B, mus)).toBeCloseTo((B * H) / 2, 9);
  });
  it('전류를 지키면 힘은 인덕턴스가 커지는 쪽이다: 같은 방향 전류의 두 코일은 끈다', () => {
    // 코일 2 를 +x 로 옮길 때 M 이 줄어드니 F = I1 I2 dM/dx 는 −x, 곧 코일 1 쪽이다
    for (const d of [0.3, 1, 2]) expect((coupling(d + 0.01, 0) - coupling(d - 0.01, 0)) / 0.02).toBeLessThan(0);
  });
});
