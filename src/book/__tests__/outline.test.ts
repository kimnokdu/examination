import { describe, expect, it } from 'vitest';
import { allConcepts, allQuestions, getConcept, getQuestion } from '../../content';
import type { SubjectId } from '../../content/types';
import { allPages, outline } from '../outline';
import scope from '../scope.json';
import fixed from './outline.fixed.json';

describe('기본서 목차', () => {
  it('필기 출제기준의 모든 세부항목을 어느 절인가 다룬다', () => {
    for (const [subject, items] of Object.entries(scope)) {
      const covered = new Set(allPages.filter((p) => p.subject === subject).flatMap((p) => p.page.covers));
      expect(Object.keys(items).filter((k) => !covered.has(k)), subject).toEqual([]);
      expect([...covered].filter((k) => !(k in items)), subject).toEqual([]);
    }
  });
  it('절 번호는 장 번호로 시작하고 1부터 차례로 붙는다', () => {
    for (const { chapters } of Object.values(outline)) for (const c of chapters) expect(c.pages.map((p) => p.id)).toEqual(c.pages.map((_, i) => `${c.n}-${i + 1}`));
  });
  it('이미 있는 절의 번호는 바뀌지 않는다. 새 절은 장의 끝에만 더한다', () => {
    // 번호가 읽은 표시를 저장하는 이름이다. 가운데에 끼우면 읽은 표시가 옆 절로 밀린다.
    // 끝에 더했거나 제목의 말만 다듬었으면 outline.fixed.json 도 똑같이 고친다.
    const now = Object.fromEntries(Object.entries(outline).map(([s, { chapters }]) => [s, chapters.map((c) => c.pages.map((p) => p.title))]));
    expect(now).toEqual(fixed);
  });
  it('요점 카드와 문제가 모두 같은 과목의 어느 절엔가 이어져 있다', () => {
    const same = (id: string, subject: SubjectId) => id.startsWith(subject + '-');
    for (const { subject, page } of allPages) {
      for (const c of page.cards) expect(getConcept(c) && same(c, subject), c).toBe(true);
      for (const q of page.quiz) expect(getQuestion(q) && same(q, subject), q).toBe(true);
    }
    const linked = new Set(allPages.flatMap(({ page }) => [...page.cards, ...page.quiz]));
    expect([...allConcepts, ...allQuestions].map((x) => x.id).filter((id) => !linked.has(id))).toEqual([]);
  });
});
