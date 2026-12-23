import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import AccuracyBar from '../../components/AccuracyBar';
import { allQuestions, getConcept, getQuestion, subjects } from '../../content';
import { daysUntil, formatDday } from '../../lib/date';
import { dueQuestionIds } from '../../lib/spacedRepetition';
import { accuracyFor, subjectAccuracy } from '../../lib/stats';
import { useNow } from '../../lib/useNow';
import { progressStore, useProgress } from '../../store/progressStore';

export default function HomePage() {
  const progress = useProgress((s) => s.progress);
  const { records, examDate, lastConceptId } = progress;
  const now = useNow();
  const dday = examDate ? daysUntil(examDate, now) : null;

  const due = useMemo(() => dueQuestionIds(records, now).filter((id) => getQuestion(id)), [records, now]);
  const perSubject = useMemo(
    () => subjects.map((s) => ({ subject: s, acc: subjectAccuracy(s.id, allQuestions, records) })),
    [records],
  );
  const totalAttempted = useMemo(() => accuracyFor(allQuestions.map((q) => q.id), records).attempted, [records]);
  const lastConcept = lastConceptId ? getConcept(lastConceptId) : undefined;

  return (
    <section className="page">
      <h1>홈</h1>

      <div className="card dday-card">
        {examDate && dday !== null ? (
          <>
            <div className="dday">{formatDday(dday)}</div>
            <div className="muted">시험일 {examDate}</div>
          </>
        ) : (
          <p>시험일을 설정하면 D-day를 보여드려요</p>
        )}
        <label className="field">
          <span className="muted">시험일</span>
          <input
            type="date"
            aria-label="시험일"
            value={examDate ?? ''}
            onChange={(e) => progressStore.getState().setExamDate(e.target.value || undefined)}
          />
        </label>
      </div>

      <div className="card">
        {due.length > 0 ? (
          <>
            <p><strong>오늘 복습할 문제 {due.length}개</strong></p>
            <Link className="btn primary" to="/quiz/run?src=review">복습 시작</Link>
          </>
        ) : (
          <p>오늘 복습할 문제가 없어요</p>
        )}
      </div>

      {lastConcept && (
        <div className="card">
          <Link className="continue-link" to={'/concepts/' + lastConcept.id}>이어서 학습: {lastConcept.title}</Link>
        </div>
      )}

      {totalAttempted === 0 && (
        <p className="card muted">아직 푼 문제가 없어요. 과목 탭에서 개념부터 시작해 보세요.</p>
      )}
      <div className="card">
        <h2>과목별 정답률</h2>
        {perSubject.map(({ subject, acc }) => (
          <AccuracyBar key={subject.id} label={subject.name} rate={acc.rate} attempted={acc.attempted} />
        ))}
        <p className="muted legend">세로선: 과락 40 · 합격 60</p>
      </div>
    </section>
  );
}
