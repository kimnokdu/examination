import { describe, it, expect } from 'vitest';
import { expectAnswer } from './verifyHelpers';

/** 정답 보기가 기대 문자열과 정확히 같고, 그 문자열을 포함하는 보기가 정답 하나뿐인지 확인한다 */
function expectExact(id: string, exact: string) {
  const q = expectAnswer(id, exact);
  expect(q.choices[q.answer], id).toBe(exact);
  expect(q.choices.filter((c) => c.includes(exact)), id).toHaveLength(1);
  return q;
}

describe('전력공학 검산', () => {
  it('pw-q01 등가선간거리', () => {
    expect(Math.cbrt(2 * 2 * 4)).toBeCloseTo(2.52, 2);
    expectExact('pw-q01', '2.52 m');
  });
  it('pw-q03 전압강하', () => {
    expect(Math.sqrt(3) * 100 * (10 * 0.8 + 20 * 0.6)).toBeCloseTo(3464.1, 1);
    expectExact('pw-q03', '3,464 V');
  });
  it('pw-q04 송전전력', () => {
    expect(((154 * 154) / 50) * Math.sin(Math.PI / 6)).toBeCloseTo(237.16, 2);
    expectExact('pw-q04', '237 MW');
  });
  it('pw-q06 단락용량', () => {
    expect((100 / 5) * 10).toBe(200);
    expectExact('pw-q06', '200 MVA');
  });
  it('pw-q07 단락전류', () => {
    const In = 10e6 / (Math.sqrt(3) * 22.9e3);
    expect(((100 / 10) * In) / 1000).toBeCloseTo(2.52, 2);
    expectExact('pw-q07', '2.52 kA');
  });
  it('pw-q08 %Z 환산', () => {
    expect((100_000 * 20) / (10 * 154 ** 2)).toBeCloseTo(8.43, 2);
    expectExact('pw-q08', '8.43 %');
  });
  it('pw-q13 콘덴서 용량', () => {
    const tan = (pf: number) => Math.sqrt(1 - pf * pf) / pf;
    expect(300 * (tan(0.6) - tan(0.8))).toBeCloseTo(175, 9);
    expectExact('pw-q13', '175 kVA');
  });
  it('pw-q14 부등률', () => {
    expect((50 + 30 + 20) / 80).toBe(1.25);
    expectExact('pw-q14', '1.25');
  });
  it('pw-q15 손실 ∝ 1/V²', () => {
    expect(1 / 2 ** 2).toBe(0.25);
    expectExact('pw-q15', '1/4배');
  });
  it('pw-q16 수력 출력', () => {
    expect(9.8 * 20 * 50 * 0.8).toBeCloseTo(7840, 9);
    expectExact('pw-q16', '7,840 kW');
  });
});
