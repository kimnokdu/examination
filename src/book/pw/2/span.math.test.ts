import { it, expect } from 'vitest';
import { displacement, DROP_AT, span, swing } from './span.math';
it('경간 제곱과 장력의 역수, 길이와 끝 힘', () => {
  expect(span(200, 15000).D).toBe(4);
  expect(span(100, 30000).D).toBe(0.5);
  expect(span(200, 15000).extra).toBeCloseTo(0.21333);
  expect(span(200, 4000, 30).pull).toBe(5000);
  for (const n of [1, 13]) {
    expect(displacement(1, n)).toBeCloseTo(0);
    expect(Math.abs(displacement(0.5, n))).toBe(1);
  }
});
it('도약은 처진 자리에서 떠나 정지 위치보다 높이 솟았다가 잦아든다', () => {
  expect(swing(2, 0)).toBe(1);
  expect(swing(2, DROP_AT)).toBeCloseTo(1);
  const after = Array.from({ length: 81 }, (_, i) => swing(2, DROP_AT + (0.8 * i) / 80));
  expect(Math.min(...after)).toBeLessThan(-0.4);
  expect(Math.min(...after)).toBeGreaterThan(-1);
  expect(Math.abs(after[80])).toBeLessThan(0.02);
});
it('미풍진동이 갤로핑보다 잦고 한 바퀴 뒤에 제자리로 온다', () => {
  const turns = (k: 0 | 1) => Array.from({ length: 2001 }, (_, i) => Math.sign(swing(k, (i + 0.3) / 2001))).filter((s, i, a) => i && s !== a[i - 1]).length;
  expect(turns(0)).toBe(8 * turns(1));
  for (const k of [0, 1] as const) expect(swing(k, 1)).toBeCloseTo(swing(k, 0));
});
