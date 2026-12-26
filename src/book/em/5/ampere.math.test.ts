import { expect, it } from 'vitest';
import { around, COIL, coilField, coilPath, crossings, LENGTH, profile, sums, through, torusField, TORUS, torusPath, WALKS, wires } from './ampere.math';
import { cross, pathField, sub, wireField, type Vec } from './current.math';

it('전류를 감싼 길은 모양에 관계없이 I, 감싸지 않은 길은 0', () => {
  const last = (w: keyof typeof WALKS) => sums(10, WALKS[w]).at(-1)!;
  expect(last('circle')).toBeCloseTo(10, 2);
  expect(last('crooked')).toBeCloseTo(10, 2);
  expect(last('outside')).toBeCloseTo(0, 9);
  for (const p of Object.values(WALKS)) { expect(p[0][0]).toBeCloseTo(p.at(-1)![0], 9); expect(p[0][1]).toBeCloseTo(p.at(-1)![1], 9); }
  // 앞으로 나오는 전류의 자계는 시계 반대쪽: 5-2 의 직선 전류를 눕힌 것과 크기가 같다
  expect(around(10, [2, 0])[1]).toBeCloseTo(Math.hypot(...wireField(10, [2, 0, 0])), 9);
});
it('도체 안팎: 속은 r 에 비례, 밖은 1/r, 겉면에서 이어지고, 동축 케이블의 밖은 0', () => {
  expect(profile('solid', 0.5)).toBeCloseTo(0.5);
  for (const b of ['solid', 'hollow', 'coax'] as const) { expect(profile(b, 1)).toBeCloseTo(1); expect(profile(b, 0.99999)).toBeCloseTo(1, 3); expect(profile(b, 2)).toBeCloseTo(0.5); }
  expect(profile('hollow', 0.5)).toBe(0);
  expect(through('coax', 2.39999)).toBeCloseTo(0, 3);
  expect(profile('coax', 2.7)).toBe(0);
});
it('솔레노이드의 자계는 +x 쪽이고, 가운데는 거의 nI, 끝은 거의 절반, 바깥은 작다', () => {
  const n = 1 / COIL.pitch;
  expect(coilField([0, 0, 0])[0] / n).toBeGreaterThan(0.94);
  expect(coilField([LENGTH / 2, 0, 0])[0] / n).toBeCloseTo(0.5, 1);
  expect(Math.abs(coilField([0, 1.35, 0])[0]) / n).toBeLessThan(0.08);
  // 그린 코일을 흐르는 차례로 더해도 같은 쪽이다
  expect(pathField(1, coilPath, [0, 0, 0])[0]).toBeCloseTo(coilField([0, 0, 0])[0], 1);
  // 네모 길의 위 변이 지나는 자리에서 전류는 화면 앞으로 나온다
  const i = coilPath.findIndex((p) => Math.abs(p[1] - COIL.r) < 1e-9);
  expect(sub(coilPath[i + 1], coilPath[i])[2]).toBeGreaterThan(0);
  expect(crossings.filter((x) => Math.abs(x) < 0.75)).toHaveLength(5);
  expect(crossings.some((x) => Math.abs(coilPath[i][0] - x) < 1e-9)).toBe(true);
});
it('토로이드: 구멍 쪽 도선은 위로, 바깥 도선은 아래로 흐르고 자계는 위에서 볼 때 시계 반대쪽', () => {
  const closed = [...torusPath, torusPath[0]];
  const inner = closed.findIndex((p) => Math.hypot(p[0], p[2]) < TORUS.R - TORUS.b + 1e-9);
  expect(sub(closed[inner + 1], closed[inner - 1])[1]).toBeGreaterThan(0);
  const f = 0.13; // 도선에서 비켜난 자리
  const at = (r: number): Vec => [r * Math.cos(f), 0, -r * Math.sin(f)];
  const h = pathField(1, closed, at(1.55));
  const way = cross([0, 1, 0], [Math.cos(f), 0, -Math.sin(f)]);
  expect(h[0] * way[0] + h[2] * way[2]).toBeCloseTo(torusField(1.55), 1);
  expect(Math.hypot(...pathField(1, closed, [0, 0, 0]))).toBeLessThan(0.2 * torusField(1.55));
  expect([wires(0.75), wires(1.55), wires(2.35)].map((w) => w.up - w.down)).toEqual([0, 24, 0]);
});
