import { expect, it } from 'vitest';
import { faces, fieldAt, shown, spread } from './gauss-divergence.math';

it('전계는 겉면에서 이어지고 밖에서는 1/r 로 준다', () => {
  expect(fieldAt(1, 0)[0]).toBeCloseTo(0.5);
  expect(fieldAt(2, 0)[0]).toBeCloseTo(0.25);
  expect(fieldAt(0, -0.5)[1]).toBeCloseTo(-0.25);
});
it('상자가 원통 안에 다 들어 있으면 1, 밖에 있으면 0', () => {
  for (const h of [0.2, 0.5]) {
    for (const x of [0, 0.3, 0.6]) expect(spread(x, h)).toBeCloseTo(1, 4);
    for (const x of [1.5, 2, 2.6]) expect(spread(x, h)).toBeCloseTo(0, 4);
  }
});
it('겉면에 걸치면 원통 안에 든 넓이의 비율이다(가우스의 정리)', () => {
  const h = 0.5;
  let hit = 0;
  const n = 600;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (Math.hypot(1 - h / 2 + (h * (i + 0.5)) / n, -h / 2 + (h * (j + 0.5)) / n) < 1) hit++;
  expect(spread(1, h)).toBeCloseTo(hit / n ** 2, 3);
});
it('밖에서는 왼쪽으로 들어온 만큼이 나머지 세 변으로 나간다', () => {
  const f = faces(2, 0.5);
  expect(f.left).toBeLessThan(0);
  expect(f.right + f.top + f.bottom).toBeCloseTo(-f.left, 5);
});
it('표의 수는 두 상자의 모든 자리에서 더하면 합과 같고, 위+아래는 참값에서 1.5 안이다', () => {
  for (const h of [0.5, 0.2]) for (let k = 0; k <= 48; k++) {
    const x = k * 0.05;
    const n = shown(x, h);
    const f = faces(x, h);
    expect(n.right + n.left + n.rest, `${h} ${x}`).toBe(n.sum);
    expect(Math.abs(n.rest - ((f.top + f.bottom) / h ** 2) * 100), `${h} ${x}`).toBeLessThanOrEqual(1.5);
    expect(n.sum).toBe(Math.round(spread(x, h) * 100) || 0);
    // 합이 0 으로 적히는 자리는 상자가 정말로 원통 밖이다
    if (n.sum === 0) expect(spread(x, h)).toBeCloseTo(0, 4);
  }
});
