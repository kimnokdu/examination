import { describe, it, expect, beforeEach } from 'vitest';
import { MOCK_RUN_KEY, clearMockRun, loadMockRun, saveMockRun, type MockRun } from '../mockRun';

const known = (id: string) => ['a', 'b'].includes(id);
const run: MockRun = { v: 1, ids: ['a', 'b'], startedAt: 1000, index: 1, answers: { a: 3 } };
const put = (raw: string) => localStorage.setItem(MOCK_RUN_KEY, raw);

beforeEach(() => localStorage.clear());

describe('mockRun', () => {
  it('저장한 시험을 그대로 읽고, 지우면 없다', () => {
    saveMockRun(localStorage, run);
    expect(loadMockRun(localStorage, known)).toEqual(run);
    clearMockRun(localStorage);
    expect(loadMockRun(localStorage, known)).toBeNull();
  });

  it.each([
    ['JSON 아님', '{'],
    ['객체 아님', 'null'],
    ['배열', '[]'],
    ['버전', JSON.stringify({ ...run, v: 2 })],
    ['ids 없음', JSON.stringify({ ...run, ids: undefined })],
    ['ids 비었음', JSON.stringify({ ...run, ids: [], answers: {}, index: 0 })],
    ['ids 중복', JSON.stringify({ ...run, ids: ['a', 'a'] })],
    ['없는 문항', JSON.stringify({ ...run, ids: ['a', 'zz'] })],
    ['문자열이 아닌 id', JSON.stringify({ ...run, ids: ['a', 1] })],
    ['startedAt 0', JSON.stringify({ ...run, startedAt: 0 })],
    ['startedAt 무한대', '{"v":1,"ids":["a"],"startedAt":1e999,"index":0,"answers":{}}'],
    ['index 범위 밖', JSON.stringify({ ...run, index: 2 })],
    ['index 음수', JSON.stringify({ ...run, index: -1 })],
    ['index 소수', JSON.stringify({ ...run, index: 0.5 })],
    ['answers 배열', JSON.stringify({ ...run, answers: [] })],
    ['answers 없음', JSON.stringify({ ...run, answers: null })],
    ['시험에 없는 답', JSON.stringify({ ...run, answers: { zz: 0 } })],
    ['답 범위 밖', JSON.stringify({ ...run, answers: { a: 4 } })],
    ['답 소수', JSON.stringify({ ...run, answers: { a: 1.5 } })],
    ['답 문자열', JSON.stringify({ ...run, answers: { a: '1' } })],
  ])('%s → null, 키 삭제', (_, raw) => {
    put(raw);
    expect(loadMockRun(localStorage, known)).toBeNull();
    expect(localStorage.getItem(MOCK_RUN_KEY)).toBeNull();
  });

  it('저장소가 없거나 던져도 조용히 넘어간다', () => {
    const fail = () => { throw new Error('no'); };
    const broken = { getItem: fail, setItem: fail, removeItem: fail } as unknown as Storage;
    for (const s of [null, broken]) {
      expect(() => { saveMockRun(s, run); clearMockRun(s); }).not.toThrow();
      expect(loadMockRun(s, known)).toBeNull();
    }
  });
});
