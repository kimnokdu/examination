import { expect } from 'vitest';
import { getQuestion } from '../index';

/** 정답 보기가 기대 문자열을 포함하는지 확인하고 문항을 돌려준다 */
export function expectAnswer(id: string, contains: string) {
  const q = getQuestion(id);
  expect(q, id).toBeDefined();
  expect(q!.choices[q!.answer], id).toContain(contains);
  return q!;
}

/** 정답 보기가 기대 문자열과 정확히 같고, 그 문자열을 포함하는 보기가 정답 하나뿐인지 확인한다 */
export function expectExact(id: string, exact: string) {
  const q = expectAnswer(id, exact);
  expect(q.choices[q.answer], id).toBe(exact);
  expect(q.choices.filter((c) => c.includes(exact)), id).toHaveLength(1);
  return q;
}
