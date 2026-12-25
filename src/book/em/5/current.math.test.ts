import { expect, it } from 'vitest';
import { cross, finite, loopPath, onAxis, pair, pathField, piece, polygon, share, shares, size, wireField, type Vec } from './current.math';

const same = (a: Vec, b: Vec, n = 3) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], n));
const straight = (l1: number, l2: number, n = 4000): Vec[] => Array.from({ length: n + 1 }, (_, i) => [0, -l1 + ((l1 + l2) * i) / n, 0]);

it('위로 흐르는 직선 전류: 조각을 더한 값이 I/2πr 이고 위에서 볼 때 시계 반대쪽으로 돈다', () => {
  same(wireField(10, [2, 0, 0]), [0, 0, -10 / (4 * Math.PI)]); // 오른쪽에서는 뒤로
  same(wireField(10, [0, 0, 2]), [10 / (4 * Math.PI), 0, 0]); // 앞에서는 오른쪽으로
  same(pathField(10, straight(400, 400, 40000), [2, 0, 0]), wireField(10, [2, 0, 0]));
});
it('유한한 직선은 I/4πa (sin β1 + sin β2) 다', () => {
  for (const [l1, l2] of [[1, 1], [0, 2], [3, 0.5]]) expect(size(pathField(8, straight(l1, l2), [1, 0, 0]))).toBeCloseTo(finite(8, 1, Math.atan(l1), Math.atan(l2)), 5);
  expect(finite(10, 1, Math.PI / 2, Math.PI / 2)).toBeCloseTo(10 / (2 * Math.PI), 9);
  expect(2 * Math.sin(Math.atan(3)) / 2).toBeCloseTo(0.949, 3); // 거리의 세 배씩 뻗으면 95%
});
it('원형 전류: 중심은 I/2a, 축 위는 더한 값과 같고 전류를 감은 손의 엄지(+y) 쪽이다', () => {
  for (const y of [0, 0.5, 1, 3]) same(pathField(5, loopPath(1.2, 720), [0, y, 0]), [0, onAxis(5, 1.2, y), 0]);
  expect(onAxis(2, 0.1, 0, 10)).toBeCloseTo(100, 9);
  // 고리 바깥 옆에서는 아래로 돌아온다
  expect(pathField(5, loopPath(1.2), [2.5, 0, 0])[1]).toBeLessThan(0);
});
it('정다각형의 변을 늘리면 원에 다가가고, 정사각형은 2√2 I/πl 이다', () => {
  expect(polygon(3, 0.5, 4)).toBeCloseTo((2 * Math.SQRT2 * 3) / Math.PI, 9);
  expect(polygon(3, 1, 720)).toBeCloseTo(3 / 2, 4);
});
it('조각의 자계는 나란한 쪽에서 0 이고 조각과 거리에 모두 수직이다', () => {
  same(piece(5, [0.1, 0, 0], [0, 0, 0], [2, 0, 0]), [0, 0, 0]);
  expect(cross([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]); // 오른쪽으로 흐르는 전류의 위쪽 점에서는 앞으로 나온다
  expect(piece(5, [0.1, 0, 0], [0, 0, 0], [0, 1, 0])[2]).toBeGreaterThan(0);
});
it('고리의 마주 보는 두 조각: 축에 수직인 몫은 지워지고, 합은 축 위의 식과 같은 비율로 준다', () => {
  const sum = (x: number) => { const [a, b] = pair(x); expect(a[1] + b[1]).toBeCloseTo(0, 12); expect(a[2]).toBeCloseTo(0, 12); return a[0] + b[0]; };
  for (const x of [0.4, 1, 3]) expect(sum(x) / sum(0)).toBeCloseTo(onAxis(1, 1, x) / onAxis(1, 1, 0), 9);
  expect(sum(0)).toBeCloseTo(2, 12);
  expect(pair(1)[0][1]).toBeGreaterThan(0); // 위 조각(앞으로 흐름)의 자계는 축에서 위로 기운다
});
it('유한 직선: 화면에 적는 두 몫의 합은 적은 합과 같고, 길이가 같으면 두 몫도 같다', () => {
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
    const [a, b] = [i / 4, j / 4];
    const s = shares(a, b);
    expect((Number(s.left) + Number(s.right)).toFixed(1)).toBe(s.all);
    expect(Math.abs(Number(s.all) - share(a, b))).toBeLessThanOrEqual(0.1);
    if (i === j) expect(s.left).toBe(s.right);
    expect(share(a, b)).toBeCloseTo((100 * finite(1, 1, Math.atan(a), Math.atan(b))) / finite(1, 1, Math.PI / 2, Math.PI / 2), 9);
  }
});
