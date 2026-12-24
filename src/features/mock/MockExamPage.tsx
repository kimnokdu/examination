import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { allQuestions, getQuestion, getSubject } from '../../content';
import type { Question } from '../../content/types';
import { buildMockExam, failedSubjects, scoreMock, timeLimitSec } from '../../lib/mockExam';
import { keepState, keptState } from '../../lib/keepState';
import { clearMockRun, MOCK_RUN_KEY, saveMockRun, type MockRun } from '../../lib/mockRun';
import type { MockResult } from '../../lib/progress';
import { mulberry32 } from '../../lib/shuffle';
import { useWide } from '../../lib/useWide';
import { getStorage } from '../../store/localBackend';
import { pullSaved, watchOtherWindows } from '../../store/otherWindows';
import { progressStore } from '../../store/progressStore';
import QuestionView from '../quiz/QuestionView';
import SolutionPanel from '../quiz/SolutionPanel';
import { examId, openRun, recorded } from './openRun';

type Phase = 'ready' | 'running' | 'result';
type Answers = Record<string, number | undefined>;
/** 결과 화면. 해설의 '관련 개념'을 보고 뒤로 돌아오면 이대로 되살린다. */
interface Finished { exam: Question[]; answers: Answers; result: MockResult; timeUp: boolean; open: number | null; shown: number }

const clampN = (raw: string | null) => {
  const n = Number(raw);
  if (raw === null || raw.trim() === '' || !Number.isFinite(n)) return 5;
  return Math.min(10, Math.max(1, Math.trunc(n)));
};
const mmss = (sec: number) => {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/** 쿼리(n, seed)가 바뀌거나 풀던 시험이 다른 창에서 끝나면 처음 화면부터 시작하도록 key 로 분리한다. */
export default function MockExamPage() {
  const { key, search } = useLocation();
  const [gone, onGone] = useReducer((n: number) => n + 1, 0);
  return <MockExam key={`${search} ${gone}`} visit={`mock ${key}${search}`} gone={gone > 0} onGone={onGone} />;
}

function MockExam({ visit, gone, onGone }: { visit: string; gone: boolean; onGone: () => void }) {
  const [params] = useSearchParams();
  const n = clampN(params.get('n'));
  const seedRaw = params.get('seed');
  const seed = seedRaw !== null && seedRaw !== '' && Number.isInteger(Number(seedRaw)) ? Number(seedRaw) : null;

  const [back] = useState(() => keptState<Finished>(visit));
  const [exam, setExam] = useState(() => back?.exam ?? buildMockExam(allQuestions, n, seed !== null ? mulberry32(seed) : Math.random));
  const [storage] = useState(getStorage);
  const [saved] = useState(() => openRun(storage));
  const limit = timeLimitSec(exam.length);

  const [phase, setPhase] = useState<Phase>(back ? 'result' : 'ready');
  const [startedAt, setStartedAt] = useState(0);
  const [remaining, setRemaining] = useState(limit);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>(back?.answers ?? {});
  const [confirming, setConfirming] = useState(false);
  const [timeUp, setTimeUp] = useState(back?.timeUp ?? false);
  const [result, setResult] = useState<MockResult | null>(back?.result ?? null);
  const [open, setOpen] = useState<number | null>(back?.open ?? null);
  const [shown, setShown] = useState(back?.shown ?? 1);
  const wide = useWide();
  const submitted = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  /**
   * 같은 시험을 다른 창에서도 열어 두었을 수 있다. 그 창에서 더 푼 답을 합쳐서 돌려준다.
   * 그 창에서 이미 제출했거나 새 시험을 시작했으면 이 창의 시험은 접고 undefined 를 돌려준다.
   */
  const catchUp = useCallback(() => {
    pullSaved(progressStore, storage);
    const run = openRun(storage);
    if (recorded(startedAt) || (run && run.startedAt > startedAt)) { onGone(); return undefined; }
    const mine = answersRef.current;
    if (run?.startedAt !== startedAt || Object.entries(run.answers).every(([id, a]) => mine[id] === a)) return mine;
    const latest = { ...mine, ...run.answers };
    setAnswers(latest);
    return latest;
  }, [onGone, startedAt, storage]);

  const submit = useCallback(
    (byTimer: boolean) => {
      if (submitted.current) return;
      const current = catchUp();
      if (!current) return;
      submitted.current = true;
      const now = Date.now();
      const durationSec = Math.min(limit, Math.max(0, Math.round((now - startedAt) / 1000)));
      const r = scoreMock(exam, current, { id: examId(startedAt), at: now, durationSec });
      const store = progressStore.getState();
      store.addMockResult(r);
      for (const q of exam) {
        const a = current[q.id];
        if (a !== undefined) store.answer(q.id, a === q.answer);
      }
      clearMockRun(storage); // 기록한 다음에 지운다. 다른 창은 이것을 보고 기록을 읽는다
      setResult(r);
      setTimeUp(byTimer);
      setPhase('result');
      window.scrollTo(0, 0);
    },
    [catchUp, exam, limit, startedAt, storage],
  );

  useEffect(() => {
    if (phase === 'result' && result) keepState(visit, { exam, answers, result, timeUp, open, shown } satisfies Finished);
  }, [visit, phase, exam, answers, result, timeUp, open, shown]);

  // 풀던 시험은 시작할 때와 답·위치가 바뀔 때마다 이 기기에 남긴다.
  useEffect(() => {
    if (phase !== 'running' || submitted.current) return;
    saveMockRun(storage, { v: 1, ids: exam.map((q) => q.id), startedAt, index, answers: answers as MockRun['answers'] });
  }, [phase, exam, startedAt, index, answers, storage]);

  useEffect(() => (phase === 'running' ? watchOtherWindows(MOCK_RUN_KEY, catchUp) : undefined), [phase, catchUp]);

  useEffect(() => {
    if (phase !== 'running') return;
    const tick = () => {
      const left = limit - Math.floor((Date.now() - startedAt) / 1000);
      setRemaining(left);
      if (left <= 0 && document.visibilityState !== 'hidden') submit(true); // 숨은 창은 다시 보일 때 제출한다
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, [phase, limit, startedAt, submit]);

  // 제출 확인은 문제 아래에 생겨서, 작은 화면에서는 아래로 밀려 안 보일 수 있다.
  const confirmCard = useRef<HTMLDivElement>(null);
  useEffect(() => { if (confirming) confirmCard.current?.scrollIntoView?.({ block: 'nearest' }); }, [confirming]);

  // 시작 화면에 풀던 시험이 있으면 남은 시간이 줄어드는 것을 보여 준다.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (phase !== 'ready' || !saved) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [phase, saved]);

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
    pullSaved(progressStore, storage);
    const run = openRun(storage);
    if (!run) { onGone(); return; }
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
        {gone && <p role="status">풀던 시험이 다른 창에서 끝났거나 새 시험으로 바뀌었어요</p>}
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
      <section className="page two result">
        <div className="pane">
          <h1>미니 모의고사 결과</h1>
          {timeUp && <p role="status">시간 종료로 자동 제출되었어요</p>}
          <div className={'verdict ' + (result.passed ? 'pass' : 'fail')}>{result.passed ? '합격' : '불합격'}</div>
          <p>평균 {result.average}점</p>
          {failed.length > 0 && <p>과락: {failed.map((s) => getSubject(s)?.name ?? s).join(', ')}</p>}
        </div>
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
                  onClick={() => { setOpen(isOpen ? null : i); setShown(1); }}
                >
                  {`${i + 1}번 ${ok ? '✓' : '✗'} ${getSubject(q.subject)?.short ?? q.subject}`}
                </button>
                {isOpen && (
                  <div className="two">
                    <div className="pane ask">
                      <QuestionView
                        question={q}
                        selected={answers[q.id] ?? null}
                        checked
                        onSelect={() => {}}
                        numberLabel={`${i + 1} / ${exam.length}`}
                      />
                    </div>
                    <SolutionPanel question={q} shown={shown} onShow={setShown} />
                  </div>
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
    <section className="page two exam">
      <div className="pane">
        <div role="timer" aria-live="off" className="timer">남은 시간 {mmss(remaining)}</div>
        <QuestionView
          question={q}
          selected={answers[q.id] ?? null}
          checked={false}
          onSelect={(c) => setAnswers((a) => ({ ...a, [q.id]: c }))}
          numberLabel={`${index + 1} / ${exam.length}`}
        />
        {/* 같은 자리에서 바뀌는 버튼은 key 를 달리한다. 그래야 두 번 누르기의 둘째 누름이 다른 버튼으로 갔다는 것을 안다(secondPress.ts) */}
        <div className="row">
          {index > 0 && <button key="prev" type="button" className="btn" onClick={() => go(index - 1)}>이전</button>}
          {index < exam.length - 1 && <button key="next" type="button" className="btn primary" onClick={() => go(index + 1)}>다음</button>}
          <button key="submit" type="button" className={index < exam.length - 1 ? 'btn' : 'btn primary'} onClick={() => setConfirming(true)}>제출</button>
        </div>
        {confirming && (
          <div ref={confirmCard} className="card confirm" role="group" aria-label="제출 확인">
            <p>{unanswered > 0 ? `안 푼 문제 ${unanswered}개` : '모든 문제를 풀었어요'}</p>
            <div className="row">
              <button key="confirm" type="button" className="btn primary" onClick={() => submit(false)}>제출하기</button>
              <button key="cancel" type="button" className="btn" onClick={() => setConfirming(false)}>계속 풀기</button>
            </div>
          </div>
        )}
      </div>
      {/* 번호판은 문제 아래에 접어 두고(key 가 바뀌어 이동하면 다시 닫힌다), 넓은 화면에서는 옆에 펴 둔다. */}
      <details className="card" key={index} open={wide}>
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
