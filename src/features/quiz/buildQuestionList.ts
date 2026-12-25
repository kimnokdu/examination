import type { Question, SubjectId } from '../../content/types';
import { getConcept, getQuestion, getSubject, questionsByConcept, questionsBySubject, questionsByUnit } from '../../content';
import type { QuestionRecord } from '../../lib/progress';
import { shuffle, type Rng } from '../../lib/shuffle';
import { pageInfo } from '../../book/outline';
import { bookmarkedQuestionIds, dueQuestionIds, wrongQuestionIds } from '../../lib/spacedRepetition';

export interface QuizList { title: string; questions: Question[]; backTo: string }

const NOT_FOUND: QuizList = { title: '문제를 찾을 수 없음', questions: [], backTo: '/quiz' };
const idsToQuestions = (ids: string[]) => ids.map(getQuestion).filter((q): q is Question => !!q);
const clampInt = (raw: string | null, min: number, max: number, dflt: number) => {
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};

export function buildQuestionList(
  params: URLSearchParams,
  ctx: { records: Record<string, QuestionRecord>; now: number; rng: Rng },
): QuizList {
  switch (params.get('src')) {
    case 'concept': {
      const c = getConcept(params.get('id') ?? '');
      return c ? { title: c.title, questions: questionsByConcept(c.id), backTo: `/concepts/${c.id}` } : NOT_FOUND;
    }
    case 'page': {
      const p = pageInfo(params.get('id') ?? '');
      return p ? { title: `${p.page.id} ${p.page.title}`, questions: idsToQuestions(p.page.quiz), backTo: `/book/${p.id}` } : NOT_FOUND;
    }
    case 'unit': {
      const s = getSubject(params.get('subject') ?? '');
      const unit = params.get('unit') ?? '';
      const qs = s ? questionsByUnit(s.id as SubjectId, unit) : [];
      return qs.length ? { title: unit, questions: qs, backTo: '/quiz' } : NOT_FOUND;
    }
    case 'subject': {
      const s = getSubject(params.get('subject') ?? '');
      if (!s) return NOT_FOUND;
      const n = clampInt(params.get('n'), 1, 50, 10);
      return { title: `${s.name} 랜덤`, questions: shuffle(questionsBySubject(s.id), ctx.rng).slice(0, n), backTo: '/quiz' };
    }
    case 'review':
      return { title: '오늘의 복습', questions: idsToQuestions(dueQuestionIds(ctx.records, ctx.now)), backTo: '/review' };
    case 'wrong':
      return { title: '오답 전체', questions: idsToQuestions(wrongQuestionIds(ctx.records)), backTo: '/review' };
    case 'bookmark':
      return { title: '북마크', questions: idsToQuestions(bookmarkedQuestionIds(ctx.records)), backTo: '/review' };
    case 'question': {
      const q = getQuestion(params.get('id') ?? '');
      return q ? { title: '문제', questions: [q], backTo: '/review' } : NOT_FOUND;
    }
    default:
      return NOT_FOUND;
  }
}
