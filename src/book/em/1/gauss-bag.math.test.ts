import { expect, it } from 'vitest';
import { BALL, CUP, chargeAt, count, crossings, directions, inside, RAYS, type Shape } from './gauss-bag.math';

it('가닥은 사방으로 고르다: 방향의 합이 거의 0 이고 위아래가 반반이다', () => {
  const d = directions(RAYS);
  for (const k of [0, 1, 2]) expect(Math.abs(d.reduce((s, v) => s + v[k], 0)) / RAYS).toBeLessThan(0.03);
  expect(d.filter((v) => v[1] > 0)).toHaveLength(RAYS / 2);
});
it('전하가 안에 있으면 나감 − 들어옴 = 가닥 수, 밖에 있으면 0 (면의 모양과 자리에 관계없이)', () => {
  for (const shape of ['ball', 'cup'] as Shape[]) for (let s = 0; s <= 2.5001; s += 0.05) {
    const c = count(shape, s);
    expect(c.net, `${shape} ${s}`).toBe(c.inside ? RAYS : 0);
  }
});
it('공의 가운데에 있는 전하에서는 모든 가닥이 한 번씩 나간다', () => {
  expect(count('ball', 0)).toMatchObject({ out: RAYS, back: 0 });
});
it('컵의 벽 속에서는 빈 곳을 건너 다시 들어오는 가닥이 있다', () => {
  expect(count('cup', 1.2).back).toBeGreaterThan(3);
  expect(directions(RAYS).some((d) => crossings('cup', chargeAt(1.2), d).length === 3)).toBe(true);
  expect(count('ball', 1.2).back).toBe(0);
});
it('컵의 빈 곳은 면의 밖, 벽 속은 면의 안이다', () => {
  expect(inside('cup', chargeAt(0))).toBe(false);
  expect(inside('cup', chargeAt(1.2))).toBe(true);
  expect(inside('cup', chargeAt(2.2))).toBe(false);
  expect(inside('cup', [0, 1.2, 0])).toBe(false);
  expect(inside('cup', [0, -1.2, 0])).toBe(true);
});

it('막대의 어느 눈금에서도 전하가 면 위(0.01 안)에 놓이지 않는다', () => {
  for (let k = 0; k <= 50; k++) for (const r of [BALL, CUP.inner, CUP.outer]) expect(Math.abs(k * 0.05 - r), `${k * 0.05} ↔ ${r}`).toBeGreaterThan(0.01);
});
