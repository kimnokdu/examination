import { expect } from 'vitest';
import { getQuestion } from '../index';

/** 정답 보기가 기대 문자열을 포함하는지 확인하고 문항을 돌려준다 */
export function expectAnswer(id: string, contains: string) {
  const q = getQuestion(id);
  expect(q, id).toBeDefined();
  expect(q!.choices[q!.answer], id).toContain(contains);
  return q!;
}
