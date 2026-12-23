import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { RichText } from '../../components/RichText';
import { progressStore } from '../../store/progressStore';
import { buildQuestionList } from './buildQuestionList';
import QuestionView from './QuestionView';
import SolutionPanel from './SolutionPanel';

const MARKS = ['①', '②', '③', '④'];

/** 링크를 누를 때마다(같은 주소의 다시 풀기도) 세션을 새로 시작하도록 key 로 분리한다. 주소를 직접 고치면 key 가 그대로라 search 도 넣는다. */
export default function QuizRunPage() {
  const { key, search } = useLocation();
  return <QuizRun key={key + search} />;
}

function QuizRun() {
  const [params] = useSearchParams();
  // 세션 시작 시 한 번만 구성한다(복습 중 졸업해도 목록·순서 유지).
  const [list] = useState(() =>
    buildQuestionList(params, { records: progressStore.getState().progress.records, now: Date.now(), rng: Math.random }),
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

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
      <section className="page">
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
            onClick={() => { setIndex(0); setSelected(null); setChecked(false); setResults([]); setFinished(false); }}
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
    setChecked(true);
    setResults((r) => [...r, correct]);
  };
  const next = () => {
    setIndex(index + 1);
    setSelected(null);
    setChecked(false);
    window.scrollTo(0, 0);
  };

  return (
    <section className="page">
      <QuestionView question={q} selected={selected} checked={checked} onSelect={setSelected} numberLabel={`${index + 1} / ${total}`} />
      {checked && (
        <>
          <div className={'result-banner ' + (selected === q.answer ? 'ok' : 'bad')} role="status">
            {selected === q.answer ? '정답입니다' : `오답입니다 · 정답 ${MARKS[q.answer]}`}
          </div>
          <SolutionPanel key={q.id} question={q} chosen={selected} />
        </>
      )}
      <div className="sticky-cta">
        {!checked ? (
          <button key="check" type="button" className="btn primary" disabled={selected === null} onClick={check}>확인</button>
        ) : isLast ? (
          <button key="finish" type="button" className="btn primary" onClick={() => setFinished(true)}>결과 보기</button>
        ) : (
          <button key="next" type="button" className="btn primary" onClick={next}>다음 문제</button>
        )}
      </div>
    </section>
  );
}
