import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RichText } from '../../components/RichText';
import { getConcept } from '../../content';
import type { Question } from '../../content/types';
import { progressStore, useProgress } from '../../store/progressStore';
import { Visual } from '../../visuals/Visual';

/** 문제가 바뀌면 `key={question.id}`로 다시 마운트해 단계를 1로 되돌린다. */
export default function SolutionPanel({ question }: { question: Question; chosen: number | null }) {
  const [shown, setShown] = useState(1);
  const bookmarked = useProgress((s) => s.progress.records[question.id]?.bookmarked);
  const steps = question.steps;
  const total = steps.length;
  const current = Math.min(shown, total);
  const spec = question.visual === null ? undefined : (question.visual ?? getConcept(question.conceptIds[0])?.visual);

  return (
    <div className="solution">
      {spec && <Visual spec={spec} override={current > 0 ? steps[current - 1].highlight : undefined} />}
      <ol className="steps">
        {steps.slice(0, current).map((s, i) => (
          <li key={i} className={i === current - 1 ? 'current' : undefined}>
            <span className="step-no">단계 {i + 1}</span>
            <RichText text={s.text} />
          </li>
        ))}
      </ol>
      {current < total ? (
        <div className="row">
          <button type="button" className="btn" onClick={() => setShown(current + 1)}>다음 단계</button>
          <button type="button" className="btn" onClick={() => setShown(total)}>전체 보기</button>
        </div>
      ) : question.tip ? (
        <div className="tip">⚡ 빠른 풀이 <RichText text={question.tip} /></div>
      ) : null}
      <div className="row">
        {question.conceptIds.map((id) => {
          const c = getConcept(id);
          return c ? <Link key={id} className="btn" to={'/concepts/' + id}>관련 개념: {c.title}</Link> : null;
        })}
        <button
          type="button"
          className="btn"
          aria-pressed={!!bookmarked}
          onClick={() => progressStore.getState().toggleBookmark(question.id)}
        >
          {bookmarked ? '★ 북마크됨' : '☆ 북마크'}
        </button>
      </div>
    </div>
  );
}
