import { expect, it } from 'vitest';
import { BALL, ballAt, LOOP, madeE, madeH, magnetB, MAGNET, meters, ohmic, split, V0 } from './laws.math';

it('자석의 끝을 감싼 면에서 나간 자속과 들어온 자속은 같다', () => {
  for (const k of [1, -1]) {
    const [, cy] = ballAt(k);
    let [out, into] = [0, 0];
    const n = 160;
    // 축 둘레로 대칭이라 한 자오선만 더한다. 자석의 옆면(전류 고리)은 피해 간다
    for (let i = 0; i < n; i++) {
      const f = ((i + 0.5) * Math.PI) / n;
      const nrm: [number, number] = [Math.sin(f), Math.cos(f)];
      const b = magnetB([BALL * nrm[0], cy + BALL * nrm[1], 0]);
      const d = (b[0] * nrm[0] + b[1] * nrm[1]) * 2 * Math.PI * BALL ** 2 * Math.sin(f) * (Math.PI / n);
      if (d > 0) out += d; else into -= d;
    }
    expect(out).toBeGreaterThan(0.05);
    expect(Math.abs(out - into) / out).toBeLessThan(0.02);
  }
});
it('B 는 자석 속에서도 S극에서 N극으로 지난다', () => {
  expect(magnetB([0, 0, 0])[1]).toBeGreaterThan(0);
  expect(magnetB([0, MAGNET.half + 0.4, 0])[1]).toBeGreaterThan(0);
  expect(magnetB([0.9, 0, 0])[1]).toBeLessThan(0);
});
it('늘어나는 B 의 E 와 늘어나는 D 의 H 는 서로 반대로 돈다', () => {
  // 앞쪽 자리에서 H 는 오른쪽, E 는 왼쪽
  expect(madeH(1, [0, 0, 1])[0]).toBe(1);
  expect(madeE(1, [0, 0, 1])[0]).toBe(-1);
});
it('두 전압계의 차는 저항을 어떻게 나누어도 기전력이다', () => {
  for (const r of [1, 4, 6, 11]) { const m = meters(r); expect(m.right - m.left).toBeCloseTo(LOOP.emf, 12); }
  expect(meters(4, false)).toMatchObject({ i: 0, left: 0, right: 0 });
});
it('전원의 전압은 저항의 몫과 자속이 변하는 몫의 합이다', () => {
  // L di/dt = R·τ·di/dt 이므로 t 를 시정수로 재면 저항 전압을 미분한 값이다
  const d = 1e-5;
  for (const t of [0.2, 1, 3]) expect(ohmic(t) + (ohmic(t + d) - ohmic(t - d)) / (2 * d)).toBeCloseTo(V0, 6);
  for (let t = 0; t <= 5; t += 0.1) { const s = split(t); expect(Number(s.ri) + Number(s.flux)).toBeCloseTo(V0, 9); }
});
