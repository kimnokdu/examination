import { describe, it, expect } from 'vitest';
import { buildQuestionList } from '../buildQuestionList';
import { questionsByConcept, questionsBySubject, questionsByUnit, allQuestions } from '../../../content';
import { pageInfo } from '../../../book/outline';
import { mulberry32 } from '../../../lib/shuffle';
import type { QuestionRecord } from '../../../lib/progress';

const ctx = (records: Record<string, QuestionRecord> = {}) => ({ records, now: 1000, rng: mulberry32(1) });
const P = (s: string) => new URLSearchParams(s);
const wrong = (dueAt: number): QuestionRecord => ({ attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt } });

describe('buildQuestionList', () => {
  it('개념별', () => {
    const r = buildQuestionList(P('src=concept&id=em-gauss'), ctx());
    expect(r.questions.map((q) => q.id)).toEqual(questionsByConcept('em-gauss').map((q) => q.id));
    expect(r.backTo).toBe('/concepts/em-gauss');
  });
  it('기본서의 절', () => {
    const r = buildQuestionList(P('src=page&id=mc/5-1'), ctx());
    expect(r.questions.map((q) => q.id)).toEqual(pageInfo('mc/5-1')!.page.quiz);
    expect(r).toMatchObject({ title: `5-1 ${pageInfo('mc/5-1')!.page.title}`, backTo: '/book/mc/5-1' });
  });
  it('단원별', () => {
    const r = buildQuestionList(P('src=unit&subject=em&unit=정전계'), ctx());
    expect(r.questions.map((q) => q.id)).toEqual(questionsByUnit('em', '정전계').map((q) => q.id));
    expect(r.title).toBe('정전계');
  });
  it('과목 랜덤 n개(최대 과목 문항 수)', () => {
    const r = buildQuestionList(P('src=subject&subject=em&n=2'), ctx());
    expect(r.questions).toHaveLength(Math.min(2, questionsBySubject('em').length));
    expect(r.questions.every((q) => q.subject === 'em')).toBe(true);
  });
  it('복습: 기한 지난 것만, 콘텐츠에 없는 ID는 무시', () => {
    const [a, b] = allQuestions;
    const r = buildQuestionList(P('src=review'), ctx({ [a.id]: wrong(10), [b.id]: wrong(5000), 'zz-q99': wrong(1) }));
    expect(r.questions.map((q) => q.id)).toEqual([a.id]);
  });
  it('오답 전체·북마크·단일 문항', () => {
    const [a, b] = allQuestions;
    const records = { [a.id]: wrong(5000), [b.id]: { attempts: 0, correct: 0, lastResult: 'wrong' as const, lastAt: 0, bookmarked: true, bookmarkAt: 1 } };
    expect(buildQuestionList(P('src=wrong'), ctx(records)).questions.map((q) => q.id)).toEqual([a.id]);
    expect(buildQuestionList(P('src=bookmark'), ctx(records)).questions.map((q) => q.id)).toEqual([b.id]);
    expect(buildQuestionList(P(`src=question&id=${b.id}`), ctx()).questions.map((q) => q.id)).toEqual([b.id]);
  });
  it('알 수 없는 요청은 빈 목록', () => {
    for (const s of ['', 'src=concept&id=zz', 'src=page&id=mc/99-9', 'src=subject&subject=zz', 'src=unit&subject=em&unit=없음', 'src=what']) {
      const r = buildQuestionList(P(s), ctx());
      expect(r.questions).toEqual([]);
      expect(r.title).toBe('문제를 찾을 수 없음');
    }
  });
});
