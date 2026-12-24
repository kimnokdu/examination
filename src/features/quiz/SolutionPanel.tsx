import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { RichText } from '../../components/RichText';
import { getConcept, questionVisual } from '../../content';
import type { Question } from '../../content/types';
import { useWide } from '../../lib/useWide';
import { progressStore, useProgress } from '../../store/progressStore';
import { Visual } from '../../visuals/Visual';

/** shown: 지금까지 편 단계 수(1부터). 몇 단계까지 폈는지는 화면이 기억한다. */
export default function SolutionPanel({ question, shown, onShow }: { question: Question; shown: number; onShow(shown: number): void }) {
  const bookmarked = useProgress((s) => s.progress.records[question.id]?.bookmarked);
  const steps = question.steps;
  const total = steps.length;
  const current = Math.min(shown, total);
  const spec = questionVisual(question);

  // 새로 편 단계가, 접거나 펼쳤을 때는 보던 단계가 화면 밖이면 보이는 곳까지 옮긴다. 처음 그릴 때(뒤로 돌아왔을 때도)는 그대로 둔다.
  const wide = useWide();
  const list = useRef<HTMLOListElement>(null);
  const before = useRef({ current, wide });
  useEffect(() => {
    const was = before.current;
    before.current = { current, wide };
    const step = current > was.current ? was.current : wide !== was.wide ? current - 1 : -1;
    list.current?.children[step]?.scrollIntoView?.({ block: 'nearest' });
  }, [current, wide]);

  return (
    <div className="solution">
      {spec && <Visual spec={spec} override={current > 0 ? steps[current - 1].highlight : undefined} />}
      <ol className="steps" ref={list}>
        {steps.slice(0, current).map((s, i) => (
          <li key={i} className={i === current - 1 ? 'current' : undefined}>
            <span className="step-no">단계 {i + 1}</span>
            <RichText text={s.text} />
          </li>
        ))}
      </ol>
      {current < total ? (
        <div className="row">
          <button type="button" className="btn" onClick={() => onShow(current + 1)}>다음 단계</button>
          <button type="button" className="btn" onClick={() => onShow(total)}>전체 보기</button>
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
