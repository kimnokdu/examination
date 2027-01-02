import { describe, it, expect } from 'vitest';
import { along, ARRIVE, BIRTHS, circuits, CORE, fuelEnd, lattice, moment, neutrons, nuclei, pathLength, population, remaining, SG, SPLIT, targets, travelled, type Point } from './reactor.math';

it('세대마다 일정한 비로 바뀌고 반감기마다 절반이 된다', () => {
  for (const k of [0.8, 1, 1.2]) {
    expect(population(k, 0)).toBe(100);
    for (let i = 1; i <= 5; i++) expect(population(k, i) / population(k, i - 1)).toBeCloseTo(k);
  }
  expect(remaining(0)).toBe(100);
  expect(remaining(3)).toBe(12.5);
  expect(remaining(5)).toBe(3.125);
});
/** 두 꺾은선 사이의 가장 짧은 거리 */
const dots = (path: Point[]) => path.slice(1).flatMap((b, i) => Array.from({ length: 41 }, (_, j) => b.map((v, n) => path[i][n] + ((v - path[i][n]) * j) / 40)));
const gap = (a: Point[], b: Point[]) => Math.min(...dots(a).flatMap((p) => dots(b).map((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))));
it('복수는 증기가 생긴 장치로 돌아오고 가압수형의 일차 계통은 따로 닫힌다', () => {
  for (const pwr of [true, false]) {
    const [steam, feed, primary] = circuits(pwr);
    expect(steam[steam.length - 1]).toEqual(feed[0]);
    expect(feed[feed.length - 1]).toEqual(steam[0]);
    expect(steam[0][0]).toBe(pwr ? -0.36 : -1.85);
    if (pwr) {
      expect(primary[0]).toEqual(primary[primary.length - 1]);
      // 1차수는 증기발생기의 U자 관 안에만 있고, 관과 2차수의 구슬은 어디에서도 닿지 않는다
      for (const loop of circuits(true).slice(2)) {
        expect(Math.hypot(SG.leg, SG.z) + SG.tube).toBeLessThan(SG.r);
        for (const second of [steam, feed]) expect(gap(loop, second)).toBeGreaterThan(SG.tube + 0.063);
      }
    } else expect(primary).toBeUndefined();
  }
});
it('재처리 뒤에도 처분할 폐기물이 있다', () => {
  expect(fuelEnd(true)).toContain('폐기물 처분');
  expect(fuelEnd(false)).toEqual(['직접 처분']);
});
it('가운데 안내관은 비워 두고 연료봉 바깥에 물길을 남긴다', () => {
  expect(lattice.filter((p) => p.guide)).toEqual([{ x: 120, y: 112, guide: true }]);
  for (const a of lattice) for (const b of lattice) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(2 * 25);
});

describe('한 세대의 중성자', () => {
  const count = (k: number, fate: string) => neutrons(k).filter((n) => n.fate === fate).length;
  it('다시 갈라진 핵의 비가 k 이고, 분열과 흡수와 누설을 더하면 나온 수다', () => {
    for (const k of [0.8, 1, 1.2]) {
      expect(count(k, '분열') / BIRTHS.length).toBeCloseTo(k, 9);
      expect(population(k, 1) / population(k, 0)).toBeCloseTo(count(k, '분열') / BIRTHS.length, 9);
      expect(count(k, '분열') + count(k, '흡수') + count(k, '누설')).toBe(BIRTHS.reduce((a, b) => a + b));
      expect(count(k, '누설')).toBe(2);
    }
    expect([0.8, 1, 1.2].map((k) => count(k, '흡수'))).toEqual([6, 5, 4]);
  });
  it('중성자마다 갈라진 핵에서 나와 제 끝에서 멈춘다', () => {
    for (const k of [0.8, 1, 1.2]) {
      const list = neutrons(k);
      BIRTHS.forEach((n, i) => expect(list.filter((x) => x.from === i)).toHaveLength(n));
      const hit = list.flatMap((n) => n.target ?? []);
      expect(new Set(hit).size).toBe(hit.length);
      for (const n of list) {
        const [x, y] = along(n.path, travelled(ARRIVE));
        expect(along(n.path, travelled(SPLIT))).toEqual(nuclei[n.from]);
        expect([x, y]).toEqual(n.path[n.path.length - 1]);
        expect(y > CORE.y0 && y < CORE.y1).toBe(n.fate !== '누설');
        if (n.target !== undefined) expect([x, y]).toEqual(targets[n.target]);
        expect(along(n.path, pathLength(n.path) / 2)[0]).toBeGreaterThan(nuclei[n.from][0]);
      }
      // 핵을 가르러 가는 중성자는 흡수하는 물질을 지나지 않는다
      for (const a of list) if (a.fate === '흡수') for (const b of list) if (b.fate === '분열')
        for (let s = 0; s < 300; s += 2) expect(Math.hypot(...along(b.path, s).map((v, i) => v - a.path[2][i]) as [number, number])).toBeGreaterThan(8);
    }
  });
  it('막대는 핵이 다시 갈라진 뒤에 하나씩 늘어 다섯 세대에서 끝난다', () => {
    expect(moment(0).bars).toBe(1);
    expect(moment(0.1).bars).toBe(1);
    expect(moment(0.19).bars).toBe(2);
    expect(moment(0.21).bars).toBe(2);
    expect(moment(0.9999).bars).toBe(6);
  });
});
