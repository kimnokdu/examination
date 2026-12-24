import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { RichText } from '../../components/RichText';
import { keepState, keptState } from '../../lib/keepState';
import { progressStore } from '../../store/progressStore';
import { buildQuestionList, type QuizList } from './buildQuestionList';
import QuestionView from './QuestionView';
import SolutionPanel from './SolutionPanel';

const MARKS = ['①', '②', '③', '④'];

/** 링크를 누를 때마다(같은 주소의 다시 풀기도) 세션을 새로 시작하도록 key 로 분리한다. 주소를 직접 고치면 key 가 그대로라 search 도 넣는다. */
export default function QuizRunPage() {
  const { key, search } = useLocation();
  const visit = `quiz ${key}${search}`;
  return <QuizRun key={visit} visit={visit} />;
}

interface Session {
  list: QuizList;
  index: number;
  selected: number | null;
  checked: boolean;
  /** 해설을 몇 단계까지 폈는지 */
  shown: number;
  results: boolean[];
  finished: boolean;
}
const ATTEMPT = { selected: null, checked: false, shown: 1 };
const START = { ...ATTEMPT, index: 0, results: [], finished: false };

function QuizRun({ visit }: { visit: string }) {
  const [params] = useSearchParams();
  // 목록은 세션을 시작할 때 한 번만 만든다(복습 중 졸업해도 목록·순서 유지).
  // 해설의 '관련 개념'을 보고 뒤로 돌아오면 풀던 자리에서 이어 간다.
  const [session, setSession] = useState<Session>(() => keptState<Session>(visit) ?? {
    ...START,
    list: buildQuestionList(params, { records: progressStore.getState().progress.records, now: Date.now(), rng: Math.random }),
  });
  useEffect(() => keepState(visit, session), [visit, session]);
  const change = (part: Partial<Session>) => setSession((s) => ({ ...s, ...part }));
  const verdict = useRef<HTMLDivElement>(null);
  const { list, index, selected, checked, shown, results, finished } = session;

  const total = list.questions.length;
  if (total === 0) {
    return (
      <section className="page">
        <h1>{list.title}</h1>
        <p>풀 문제가 없어요</p>
        <Link className="btn" to={list.backTo}>돌아가기</Link>
      </section>
    );
  }

  if (finished) {
    const right = results.filter(Boolean).length;
    const missed = list.questions.filter((_, i) => results[i] === false);
    return (
      <section className="page settle">
        <h1>{list.title}</h1>
        <p className="dday">{right} / {total} 정답</p>
        {missed.length > 0 && (
          <div className="card">
            <h2>틀린 문제</h2>
            <ul className="concept-list">
              {missed.map((q) => (
                <li key={q.id} className="row">
                  <RichText text={q.stem.split('\n')[0]} />
                  <Link className="btn" to={'/quiz/run?src=question&id=' + q.id}>다시 풀기</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="row">
          <button
            type="button"
            className="btn primary"
            onClick={() => { change(START); window.scrollTo(0, 0); }}
          >
            처음부터 다시
          </button>
          <Link className="btn" to={list.backTo}>돌아가기</Link>
        </div>
      </section>
    );
  }

  const q = list.questions[index];
  const isLast = index === total - 1;

  const check = () => {
    if (checked || selected === null) return;
    const correct = selected === q.answer;
    progressStore.getState().answer(q.id, correct);
    flushSync(() => change({ checked: true, results: [...results, correct] }));
    verdict.current?.scrollIntoView?.({ block: 'nearest' }); // 낮은 화면에서는 보기 아래의 채점 결과가 가려져 있다
  };
  const next = () => {
    change({ ...ATTEMPT, index: index + 1 });
    window.scrollTo(0, 0);
  };
  const finish = () => {
    change({ finished: true });
    window.scrollTo(0, 0);
  };

  return (
    <section className="page two quiz">
      <div className="pane ask" key={q.id}>
        <QuestionView question={q} selected={selected} checked={checked} onSelect={(i) => change({ selected: i })} numberLabel={`${index + 1} / ${total}`} />
        {checked && (
          <div ref={verdict} className={'result-banner ' + (selected === q.answer ? 'ok' : 'bad')} role="status">
            {selected === q.answer ? '정답입니다' : `오답입니다 · 정답 ${MARKS[q.answer]}`}
          </div>
        )}
      </div>
      {checked ? (
        <SolutionPanel question={q} shown={shown} onShow={(n) => change({ shown: n })} />
      ) : (
        <p className="pane-hint">답을 고르고 확인을 누르면<br />여기에 그림 해설이 나와요</p>
      )}
      <div className="sticky-cta settle">
        {!checked ? (
          <button key="check" type="button" className="btn primary" disabled={selected === null} onClick={check}>확인</button>
        ) : isLast ? (
          <button key="finish" type="button" className="btn primary" onClick={finish}>결과 보기</button>
        ) : (
          <button key="next" type="button" className="btn primary" onClick={next}>다음 문제</button>
        )}
      </div>
    </section>
  );
}
