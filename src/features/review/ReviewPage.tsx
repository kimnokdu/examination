import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RichText } from '../../components/RichText';
import SubjectBadge from '../../components/SubjectBadge';
import { getQuestion, unitOfQuestion } from '../../content';
import { formatDue } from '../../lib/date';
import { bookmarkedQuestionIds, dueQuestionIds, wrongQuestionIds } from '../../lib/spacedRepetition';
import { useNow } from '../../lib/useNow';
import { useProgress } from '../../store/progressStore';

type Tab = 'review' | 'wrong' | 'bookmark';

const EMPTY: Record<Tab, string> = {
  review: '오늘 복습할 문제가 없어요',
  wrong: '틀린 문제가 없어요',
  bookmark: '북마크한 문제가 없어요',
};

export default function ReviewPage() {
  const records = useProgress((s) => s.progress.records);
  const now = useNow();
  const [tab, setTab] = useState<Tab>('review');

  const lists = useMemo(() => {
    const known = (ids: string[]) => ids.filter((id) => getQuestion(id));
    return {
      review: known(dueQuestionIds(records, now)),
      wrong: known(wrongQuestionIds(records)),
      bookmark: known(bookmarkedQuestionIds(records)),
    };
  }, [records, now]);

  const ids = lists[tab];
  const tabs: [Tab, string][] = [
    ['review', `오늘 복습 (${lists.review.length})`],
    ['wrong', `오답 전체 (${lists.wrong.length})`],
    ['bookmark', `북마크 (${lists.bookmark.length})`],
  ];

  return (
    <section className="page">
      <h1>오답노트</h1>
      <p className="muted">틀린 문제는 1일 → 3일 뒤에 다시 나오고, 연속 2번 맞히면 졸업해요.</p>
      <div className="seg" role="group" aria-label="목록 종류">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {ids.length === 0 ? (
        <p className="card muted">{EMPTY[tab]}</p>
      ) : (
        <>
          <div className="row">
            <Link className="btn primary" to={'/quiz/run?src=' + tab}>모두 풀기</Link>
          </div>
          <div className="stack cards">
            {ids.map((id) => {
              const q = getQuestion(id)!;
              const review = records[id]?.review;
              return (
                <div className="card review-item" key={id}>
                  <div className="concept-meta small">
                    <SubjectBadge subject={q.subject} />
                    <span>{unitOfQuestion(q)}</span>
                    {review && <span className="muted">{formatDue(review.dueAt, now)}</span>}
                    {review && <span className="chip">{review.stage === 0 ? '1일 복습' : '3일 복습'}</span>}
                  </div>
                  <div className="clamp2"><RichText text={q.stem} /></div>
                  <Link className="btn" to={'/quiz/run?src=question&id=' + id}>풀기</Link>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
