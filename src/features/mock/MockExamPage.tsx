import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { allQuestions, getQuestion, getSubject } from '../../content';
import { buildMockExam, failedSubjects, scoreMock, timeLimitSec } from '../../lib/mockExam';
import { clearMockRun, loadMockRun, saveMockRun, type MockRun } from '../../lib/mockRun';
import type { MockResult } from '../../lib/progress';
import { mulberry32 } from '../../lib/shuffle';
import { getStorage } from '../../store/localBackend';
import { progressStore } from '../../store/progressStore';
import QuestionView from '../quiz/QuestionView';
import SolutionPanel from '../quiz/SolutionPanel';

type Phase = 'ready' | 'running' | 'result';

const known = (id: string) => getQuestion(id) !== undefined;
const clampN = (raw: string | null) => {
  const n = Number(raw);
  if (raw === null || raw.trim() === '' || !Number.isFinite(n)) return 5;
  return Math.min(10, Math.max(1, Math.trunc(n)));
};
const mmss = (sec: number) => {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/** 쿼리(n, seed)가 바뀌면 새 시험으로 시작하도록 key 로 분리한다. */
export default function MockExamPage() {
  const { search } = useLocation();
  return <MockExam key={search} />;
}

function MockExam() {
  const [params] = useSearchParams();
  const n = clampN(params.get('n'));
  const seedRaw = params.get('seed');
  const seed = seedRaw !== null && seedRaw !== '' && Number.isInteger(Number(seedRaw)) ? Number(seedRaw) : null;

  const [exam, setExam] = useState(() => buildMockExam(allQuestions, n, seed !== null ? mulberry32(seed) : Math.random));
  const [storage] = useState(getStorage);
  const [saved, setSaved] = useState(() => loadMockRun(storage, known));
  const [gone, setGone] = useState(false);
  const limit = timeLimitSec(exam.length);

  const [phase, setPhase] = useState<Phase>('ready');
  const [startedAt, setStartedAt] = useState(0);
  const [remaining, setRemaining] = useState(limit);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | undefined>>({});
  const [confirming, setConfirming] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [result, setResult] = useState<MockResult | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const submitted = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const submit = useCallback(
    (byTimer: boolean) => {
      if (submitted.current) return;
      submitted.current = true;
      clearMockRun(storage);
      const now = Date.now();
      const current = answersRef.current;
      const durationSec = Math.min(limit, Math.max(0, Math.round((now - startedAt) / 1000)));
      const r = scoreMock(exam, current, { id: `mock-${startedAt}`, at: now, durationSec });
      const store = progressStore.getState();
      // 다른 창에서 이미 제출한 시험이면 결과만 보여 주고 다시 기록하지 않는다.
      if (!store.progress.mockHistory.some((m) => m.id === r.id)) {
        store.addMockResult(r);
        for (const q of exam) {
          const a = current[q.id];
          if (a !== undefined) store.answer(q.id, a === q.answer);
        }
      }
      setResult(r);
      setTimeUp(byTimer);
      setPhase('result');
    },
    [exam, limit, startedAt, storage],
  );

  // 풀던 시험은 시작할 때와 답·위치가 바뀔 때마다 이 기기에 남긴다.
  useEffect(() => {
    if (phase !== 'running' || submitted.current) return;
    saveMockRun(storage, { v: 1, ids: exam.map((q) => q.id), startedAt, index, answers: answers as MockRun['answers'] });
  }, [phase, exam, startedAt, index, answers, storage]);

  useEffect(() => {
    if (phase !== 'running') return;
    const tick = () => {
      const left = limit - Math.floor((Date.now() - startedAt) / 1000);
      setRemaining(left);
      if (left <= 0) submit(true);
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, [phase, limit, startedAt, submit]);

  if (exam.length === 0) {
    return (
      <section className="page">
        <h1>미니 모의고사</h1>
        <p>출제할 문제가 아직 없어요</p>
        <Link className="btn" to="/quiz">문제 탭으로</Link>
      </section>
    );
  }

  /** 그사이 다른 창에서 더 풀었거나 제출했을 수 있으니 누를 때 다시 읽는다. */
  const resume = () => {
    const run = loadMockRun(storage, known);
    setSaved(run);
    if (!run) { setGone(true); return; }
    const questions = run.ids.map((id) => getQuestion(id)!);
    setExam(questions);
    setStartedAt(run.startedAt);
    setRemaining(timeLimitSec(questions.length) - Math.floor((Date.now() - run.startedAt) / 1000));
    setIndex(run.index);
    setAnswers(run.answers);
    setPhase('running');
  };

  if (phase === 'ready') {
    const left = saved ? timeLimitSec(saved.ids.length) - Math.floor((Date.now() - saved.startedAt) / 1000) : 0;
    return (
      <section className="page">
        <h1>미니 모의고사</h1>
        <p>{exam.length}문항 · 제한시간 {Math.ceil(limit / 60)}분</p>
        <p>과목별 40점 미만 과락 · 평균 60점 이상 합격 · 제출 전까지 정답은 보이지 않아요</p>
        {gone && <p role="status">다른 창에서 이미 끝난 시험이에요</p>}
        {saved && (
          <div className="card">
            <h2>풀던 모의고사가 있어요</h2>
            <p>{Object.keys(saved.answers).length} / {saved.ids.length}문항 · {left > 0 ? `남은 시간 ${mmss(left)}` : '제한시간이 끝났어요'}</p>
            <button key="resume" type="button" className="btn primary" onClick={resume}>
              {left > 0 ? '이어서 풀기' : '채점하기'}
            </button>
          </div>
        )}
        <button
          key="start"
          type="button"
          className={saved ? 'btn' : 'btn primary'}
          onClick={() => { setStartedAt(Date.now()); setRemaining(limit); setPhase('running'); }}
        >
          시작
        </button>
        {saved && <p className="muted">새로 시작하면 풀던 시험은 지워져요</p>}
      </section>
    );
  }

  if (phase === 'result' && result) {
    const failed = failedSubjects(result);
    return (
      <section className="page">
        <h1>미니 모의고사 결과</h1>
        {timeUp && <p role="status">시간 종료로 자동 제출되었어요</p>}
        <div className={'verdict ' + (result.passed ? 'pass' : 'fail')}>{result.passed ? '합격' : '불합격'}</div>
        <p>평균 {result.average}점</p>
        {failed.length > 0 && <p>과락: {failed.map((s) => getSubject(s)?.name ?? s).join(', ')}</p>}
        <div className="card">
          <table className="score-table">
            <tbody>
              {result.perSubject.map((s) => (
                <tr key={s.subject}>
                  <th scope="row">{getSubject(s.subject)?.name ?? s.subject}</th>
                  <td>{s.correct}/{s.total}</td>
                  <td>{s.score}점</td>
                  <td>{failed.includes(s.subject) && <span className="badge-bad">과락</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="concept-list">
          {exam.map((q, i) => {
            const ok = answers[q.id] === q.answer;
            const isOpen = open === i;
            return (
              <li key={q.id}>
                <button
                  type="button"
                  className="btn"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  {`${i + 1}번 ${ok ? '✓' : '✗'} ${getSubject(q.subject)?.short ?? q.subject}`}
                </button>
                {isOpen && (
                  <>
                    <QuestionView
                      question={q}
                      selected={answers[q.id] ?? null}
                      checked
                      onSelect={() => {}}
                      numberLabel={`${i + 1} / ${exam.length}`}
                    />
                    <SolutionPanel key={q.id} question={q} chosen={answers[q.id] ?? null} />
                  </>
                )}
              </li>
            );
          })}
        </ul>
        <div className="row">
          <Link className="btn" to="/quiz">문제 탭으로</Link>
          <Link className="btn" to="/stats">통계 보기</Link>
        </div>
      </section>
    );
  }

  const q = exam[index];
  const unanswered = exam.filter((x) => answers[x.id] === undefined).length;
  const go = (i: number) => { setIndex(i); setConfirming(false); window.scrollTo(0, 0); };

  return (
    <section className="page">
      <div role="timer" aria-live="off" className="timer">남은 시간 {mmss(remaining)}</div>
      <QuestionView
        question={q}
        selected={answers[q.id] ?? null}
        checked={false}
        onSelect={(c) => setAnswers((a) => ({ ...a, [q.id]: c }))}
        numberLabel={`${index + 1} / ${exam.length}`}
      />
      {/* 같은 자리에서 바뀌는 버튼은 key 를 달리해 연타가 다음 버튼에 전달되지 않게 한다 */}
      <div className="row">
        {index > 0 && <button key="prev" type="button" className="btn" onClick={() => go(index - 1)}>이전</button>}
        {index < exam.length - 1 && <button key="next" type="button" className="btn primary" onClick={() => go(index + 1)}>다음</button>}
        <button key="submit" type="button" className={index < exam.length - 1 ? 'btn' : 'btn primary'} onClick={() => setConfirming(true)}>제출</button>
      </div>
      {confirming && (
        <div className="card" role="group" aria-label="제출 확인">
          <p>{unanswered > 0 ? `안 푼 문제 ${unanswered}개` : '모든 문제를 풀었어요'}</p>
          <div className="row">
            <button key="confirm" type="button" className="btn primary" onClick={() => submit(false)}>제출하기</button>
            <button key="cancel" type="button" className="btn" onClick={() => setConfirming(false)}>계속 풀기</button>
          </div>
        </div>
      )}
      {/* 번호판은 문제 아래에 접어 둔다. key 가 바뀌어 이동하면 다시 닫힌다. */}
      <details className="card" key={index}>
        <summary>문항 목록 · {exam.length - unanswered}/{exam.length} 답함</summary>
        <div className="qgrid">
          {exam.map((x, i) => (
            <button
              key={x.id}
              type="button"
              aria-label={`${i + 1}번 문제로 이동`}
              aria-current={i === index ? 'true' : undefined}
              className={[answers[x.id] !== undefined ? 'answered' : '', i === index ? 'current' : ''].filter(Boolean).join(' ')}
              onClick={() => go(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </details>
    </section>
  );
}
