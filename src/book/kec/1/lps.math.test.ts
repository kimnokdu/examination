import { describe, expect, it } from 'vitest';
import { BUILDING, cornerFree, cornerPlaces, corners, evenCount, evenPlaces, onPerimeter, reachable, rest, rodRadius, rodTips, spots, SPHERE, type Level, type Spot, floorAt } from './lps.math';

const levels: Level[] = [1, 2, 3, 4];

describe('인하도선', () => {
  it('둘레 ÷ 최대 간격을 올리고 2가닥 이상', () => {
    expect(evenCount(100, 1)).toBe(10);
    expect(evenCount(100, 3)).toBe(7);
    expect(evenCount(100, 4)).toBe(5);
    expect(evenCount(12, 4)).toBe(2);
  });
  it('모서리 예외: 양쪽이 절반 이하이거나 한쪽이 4분의 1 이하', () => {
    // Ⅰ 등급: 10 m. 절반 5, 4분의 1 은 2.5
    expect(cornerFree([95, 5], 0, 100, 1)).toBe(true);
    expect(cornerFree([2.5, 92], 0, 100, 1)).toBe(true);
    expect(cornerFree([4, 94], 0, 100, 1)).toBe(false);
  });
  it('모서리부터 놓으면 모든 모서리가 맞고 간격이 최대 간격 이하다', () => {
    for (const l of levels) {
      const places = cornerPlaces(34, 18, l);
      for (const c of corners(34, 18)) expect(cornerFree(places, c, 104, l)).toBe(true);
    }
    expect(evenPlaces(30, 20, 4, 0)).toHaveLength(5);
  });
  it('둘레의 자리', () => {
    expect(onPerimeter(0, 30, 20)).toEqual([-15, 10]);
    expect(onPerimeter(30, 30, 20)).toEqual([15, 10]);
    expect(onPerimeter(50, 30, 20)).toEqual([15, -10]);
    expect(onPerimeter(80, 30, 20)).toEqual([-15, -10]);
  });
});

describe('회전구체', () => {
  it('땅에서는 중심이 r, 지붕 위에서는 지붕 + r', () => {
    expect(rest(-60, 0, 20).y).toBe(20);
    expect(rest(-2, 0, 20).y).toBe(44);
  });
  it('놓인 공은 건물과 돌침을 파고들지 않는다', () => {
    const tips = rodTips(3);
    for (const l of levels) {
      const r = SPHERE[l];
      for (let x = -40; x <= 45; x += 1.7) {
        const { y, touch } = rest(x, 0, r, tips);
        expect(Math.hypot(touch.x - x, touch.y - y, touch.z), '닿은 점은 겉에 있다').toBeCloseTo(r, 6);
        for (const t of tips) expect(Math.hypot(t.x - x, t.y - y, t.z)).toBeGreaterThanOrEqual(r - 1e-6);
      }
    }
  });
  it('한 돌침의 보호 반지름이 식과 같다', () => {
    const [h, hx, r] = [10, 4, 30];
    const rp = rodRadius(h, hx, r);
    const at = (d: number): Spot => ({ x: d, y: hx, z: 0, normals: [] });
    // 점을 덮는 공이 있는가: 중심을 여기저기 놓아 가장 낮게 내려오는 아랫면
    const lowest = (d: number) => {
      let low = Infinity;
      for (let c = d - r; c <= d + r; c += 0.02) low = Math.min(low, rest(c, 0, r, [{ x: 0, y: h, z: 0 }], []).y - Math.sqrt(Math.max(0, r * r - (c - d) ** 2)));
      return low;
    };
    expect(lowest(at(rp - 0.2).x)).toBeGreaterThan(hx);
    expect(lowest(at(rp + 0.2).x)).toBeLessThan(hx);
  });
  it('돌침이 없으면 지붕은 모두 닿고, r 보다 낮은 벽은 닿지 않는다', () => {
    for (const l of levels) {
      const r = SPHERE[l];
      for (const p of spots()) {
        const wall = p.normals.length === 1 && p.normals[0][1] === 0;
        if (!wall && p.y === BUILDING[0].h) expect(reachable(p, r)).toBe(true);
        if (wall && p.y < r - 1e-9 && p.x === BUILDING[0].x0) expect(reachable(p, r)).toBe(false);
      }
    }
    expect(reachable({ x: -14, y: 21, z: 0, normals: [[-1, 0, 0]] }, 20)).toBe(true);
  });
  it('3 m 돌침 넷: 지붕 가운데는 Ⅰ·Ⅱ 에서 닿고 Ⅲ·Ⅳ 에서 닿지 않는다. 긴 모서리의 가운데는 Ⅲ 까지 닿는다', () => {
    const middle: Spot = { x: -2, y: 24, z: 0, normals: [[0, 1, 0]] };
    expect(levels.map((l) => reachable(middle, SPHERE[l], rodTips(3)))).toEqual([true, true, false, false]);
    const edge = spots().find((p) => p.z === 8 && p.y === 24 && Math.abs(p.x + 2) < 2)!;
    expect(levels.map((l) => reachable(edge, SPHERE[l], rodTips(3)))).toEqual([true, true, true, false]);
  });
  it('겉면의 점은 건물 속에 있지 않다', () => {
    for (const p of spots()) for (const b of BUILDING) expect(p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1 && p.y < b.h).toBe(false);
  });
});

describe('공이 내려올 수 있는 가장 낮은 높이', () => {
  it('아무것도 없는 평지에서는 땅까지 내려온다', () => expect(floorAt(3, 20, [], [])).toBeCloseTo(0, 6));
  it('지붕 위에서는 지붕 높이다', () => expect(floorAt(-2, 20, [], BUILDING)).toBeCloseTo(24, 3));
  it('벽 옆에서는 반지름이 클수록 높은 곳까지만 내려온다', () => {
    const near = [20, 30, 45, 60].map((r) => floorAt(-15, r));
    for (let i = 1; i < 4; i++) expect(near[i]).toBeGreaterThan(near[i - 1]);
  });
});
