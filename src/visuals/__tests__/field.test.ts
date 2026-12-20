import { describe, it, expect } from 'vitest';
import { fieldAt, traceFieldLine, seedPoints } from '../math/field';

const bounds = { minX: -3, maxX: 3, minY: -2, maxY: 2 };

describe('전기력선', () => {
  it('양전하 오른쪽 점의 전계는 +x 방향', () => {
    const { ex, ey } = fieldAt([{ q: 1, x: 0, y: 0 }], 1, 0);
    expect(ex).toBeCloseTo(1);
    expect(ey).toBeCloseTo(0);
  });
  it('쌍극자: 양전하에서 출발한 선은 음전하 근처에서 끝난다', () => {
    const charges = [{ q: 1, x: -1, y: 0 }, { q: -1, x: 1, y: 0 }];
    const pts = traceFieldLine(charges, { x: -0.9, y: 0.05 }, { bounds });
    const end = pts[pts.length - 1];
    expect(Math.hypot(end.x - 1, end.y)).toBeLessThan(0.1);
  });
  it('단일 양전하의 선은 영역 밖으로 나간다', () => {
    const pts = traceFieldLine([{ q: 1, x: 0, y: 0 }], { x: 0.1, y: 0 }, { bounds });
    expect(pts[pts.length - 1].x).toBeGreaterThan(2.9);
  });
  it('seedPoints는 전하 둘레에 n개', () => {
    const s = seedPoints({ q: 1, x: 0, y: 0 }, 8, 0.1);
    expect(s).toHaveLength(8);
    for (const p of s) expect(Math.hypot(p.x, p.y)).toBeCloseTo(0.1);
  });
});
