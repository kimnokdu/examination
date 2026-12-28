import { describe, expect, it } from 'vitest';
import { FUSE_CLEAR, FUSE_MELT, HALF, MELT, at, breaking, fuseStage, heat, melting, shown } from './fuse.math';

describe('전력퓨즈', () => {
  it('용단시간에서 ∫i²dt 가 정한 값이고, 전류가 클수록 빨리 녹는다', () => {
    let before = Infinity;
    for (let k = 2; k <= 25; k++) {
      const t = melting(k);
      expect(heat(k * 1000 * Math.SQRT2, t)).toBeCloseTo(MELT, 3);
      expect(t).toBeLessThan(before);
      before = t;
    }
  });
  it('한류형은 큰 전류를 파고값 전에 끊고, 차단시간은 용단시간과 아크시간의 합이며 0.5주기보다 짧다', () => {
    for (let k = 5; k <= 25; k++) {
      const b = breaking('limiting', k);
      expect(b.tm).toBeLessThan(HALF / 2);
      expect(b.te).toBeCloseTo(b.tm + b.arc);
      expect(b.te).toBeLessThan(HALF);
      expect(b.peak).toBeLessThan(1);
      for (let t = 0; t <= b.te; t += 2e-5) expect(at('limiting', k, t).i).toBeLessThanOrEqual(b.peak + 1e-9);
    }
  });
  it('작은 전류는 파고값이 지난 뒤에 녹아 파고값을 줄이지 못한다', () => {
    expect(breaking('limiting', 2).peak).toBe(1);
  });
  it('비한류형은 전류 0점에서 끊고 파고값이 그대로 흐른다', () => {
    for (let k = 3; k <= 25; k++) {
      const b = breaking('expulsion', k);
      expect(b.te).toBeCloseTo(HALF);
      expect(b.peak).toBe(1);
      expect(at('expulsion', k, b.te - 1e-6).i).toBeCloseTo(0, 2);
    }
  });
  it('끊긴 뒤에는 전류가 0이고 전원 전압이 걸린다', () => {
    const b = breaking('limiting', 20);
    const n = at('limiting', 20, b.te + 1e-4);
    expect(n.i).toBe(0);
    expect(n.v).toBe(n.source);
    expect(at('limiting', 20, b.tm / 2).v).toBe(0);
  });
});

describe('3D 퓨즈의 차례', () => {
  it('목이 녹기 전에는 아크가 없고, 아크가 있는 동안 전류가 흐르며, 끊긴 뒤에는 전류가 없다', () => {
    for (let p = 0; p < 1; p += 0.001) {
      const n = fuseStage(p);
      expect(n.arc).toBe(p >= FUSE_MELT && p < FUSE_CLEAR);
      if (n.arc) expect([n.melted, n.flows]).toEqual([true, true]);
      expect(n.flows).toBe(p < FUSE_CLEAR);
      expect(n.heat).toBeGreaterThanOrEqual(0);
      expect(n.heat).toBeLessThanOrEqual(1);
    }
  });
});

describe('화면에 적는 시간', () => {
  it('용단 + 아크 = 전차단이고, 비한류형의 전차단시간은 늘 반주기 8.33 ms다', () => {
    for (let k = 2; k <= 25; k++) for (const kind of ['limiting', 'expulsion'] as const) {
      const n = shown(kind, k);
      expect(n.melt + n.arc).toBeCloseTo(n.total, 9);
      if (kind === 'expulsion') expect(n.total).toBe(8.33);
    }
  });
});
