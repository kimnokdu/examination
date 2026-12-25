import { expect, it } from 'vitest';
import { linesOf } from './field-lines.scene';

const near = (line: ReturnType<typeof linesOf>[number], x: number) => Math.abs(line[line.length - 1].x - x) < 0.4 && Math.hypot(line[line.length - 1].y, line[line.length - 1].z) < 0.4;

it('가닥 수는 전하량에 비례한다', () => {
  expect(linesOf([1, 0])).toHaveLength(24);
  expect(linesOf([1, 1])).toHaveLength(48);
});
it('+2Q 에서 나온 가닥의 절반이 −Q 에서 끝난다', () => {
  const ended = linesOf([2, -1]).filter((l) => near(l, 1.05)).length;
  expect(ended / 48).toBeCloseTo(0.5, 1);
});
it('−전하의 전기력선은 전하로 들어가서 끝난다', () => {
  for (const l of linesOf([-1, 0])) expect(l[0].length()).toBeGreaterThan(l[l.length - 1].length());
});
it('같은 부호의 두 전하 한가운데로는 지나지 않는다', () => {
  for (const l of linesOf([1, 1])) expect(Math.min(...l.map((p) => p.length()))).toBeGreaterThan(0.1);
});
