import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AccuracyBar from '../../components/AccuracyBar';
import { allQuestions, getConcept, getQuestion, subjects } from '../../content';
import { daysUntil, formatDday } from '../../lib/date';
import { timeLimitSec } from '../../lib/mockExam';
import { dueQuestionIds } from '../../lib/spacedRepetition';
import { accuracyFor, subjectAccuracy } from '../../lib/stats';
import { useNow } from '../../lib/useNow';
import { getStorage } from '../../store/localBackend';
import { progressStore, useProgress } from '../../store/progressStore';
import { openRun } from '../mock/openRun';
import { pageInfo } from '../../book/outline';
import { hasPage } from '../../book/registry';

export default function HomePage() {
  const progress = useProgress((s) => s.progress);
  const { records, examDate, lastConceptId } = progress;
  const lastPageId = useProgress((s) => s.book.lastPageId);
  const now = useNow();
  const dday = examDate ? daysUntil(examDate, now) : null;
  const [run] = useState(() => openRun(getStorage()));
  const timeLeft = run !== null && now < run.startedAt + timeLimitSec(run.ids.length) * 1000;

  const due = useMemo(() => dueQuestionIds(records, now).filter((id) => getQuestion(id)), [records, now]);
  const perSubject = useMemo(
    () => subjects.map((s) => ({ subject: s, acc: subjectAccuracy(s.id, allQuestions, records) })),
    [records],
  );
  const totalAttempted = useMemo(() => accuracyFor(allQuestions.map((q) => q.id), records).attempted, [records]);
  const lastConcept = lastConceptId ? getConcept(lastConceptId) : undefined;
  const page = lastPageId ? pageInfo(lastPageId) : undefined;
  const lastPage = page && hasPage(page.id) ? page : undefined;

  return (
    <section className="page two">
      <h1>홈</h1>

      <div className="pane">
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

        {run && (
          <div className="card">
            <p><strong>{timeLeft ? '풀던 모의고사가 있어요' : '제한시간이 끝난 모의고사가 있어요'}</strong>{timeLeft && ' · 시간은 계속 가고 있어요'}</p>
            <Link className="btn primary" to="/mock">{timeLeft ? '이어서 풀기' : '채점하기'}</Link>
          </div>
        )}

        {lastPage && (
          <div className="card">
            <Link className="continue-link" to={'/book/' + lastPage.id}>이어서 읽기: {lastPage.page.id} {lastPage.page.title}</Link>
          </div>
        )}

        {lastConcept && (
          <div className="card">
            <Link className="continue-link" to={'/concepts/' + lastConcept.id}>이어서 학습: {lastConcept.title}</Link>
          </div>
        )}

        {totalAttempted === 0 && (
          <p className="card muted">아직 푼 문제가 없어요. 과목 탭에서 개념부터 시작해 보세요.</p>
        )}
      </div>
      <div className="pane">
        <div className="card">
          <h2>과목별 정답률</h2>
          {perSubject.map(({ subject, acc }) => (
            <AccuracyBar key={subject.id} label={subject.name} rate={acc.rate} attempted={acc.attempted} />
          ))}
          <p className="muted legend">세로선: 과락 40 · 합격 60</p>
        </div>
      </div>
    </section>
  );
}
