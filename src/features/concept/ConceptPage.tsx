import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RichText } from '../../components/RichText';
import Stars from '../../components/Stars';
import SubjectBadge from '../../components/SubjectBadge';
import { Tex } from '../../components/Tex';
import { getConcept, questionsByConcept } from '../../content';
import { progressStore } from '../../store/progressStore';
import { pagesOfCard } from '../../book/outline';
import { hasPage } from '../../book/registry';
import ConceptVisual from './ConceptVisual';
import NotFound from '../NotFound';

/** 수식이 없는 짧은 칸은 낱말이 끊기지 않게 한 줄로 둔다. */
const cellClass = (text: string) => (!text.includes('$') && [...text].length <= 7 ? 'nowrap' : undefined);

export default function ConceptPage() {
  const { conceptId = '' } = useParams();
  const concept = getConcept(conceptId);
  const found = !!concept;

  useEffect(() => {
    if (found) progressStore.getState().setLastConcept(conceptId);
  }, [conceptId, found]);

  if (!concept) return <NotFound />;
  const n = questionsByConcept(concept.id).length;
  const pages = pagesOfCard(concept.id).filter((p) => hasPage(p.id));

  return (
    <section className="page two concept">
      <div className="pane">
        <div className="concept-meta">
          <SubjectBadge subject={concept.subject} />
          <span className="muted">{concept.unit}</span>
          <Stars n={concept.frequency} />
        </div>
        <h1>{concept.title}</h1>

        <ul className="summary">
          {concept.summary.map((line, i) => <li key={i}><RichText text={line} /></li>)}
        </ul>

        {concept.formulas.length > 0 && (
          <div className="formulas">
            {concept.formulas.map((f, i) => (
              <div className="formula" key={i}>
                <span className="formula-label"><RichText text={f.label} /></span>
                <Tex tex={f.tex} display />
              </div>
            ))}
          </div>
        )}
      </div>

      <ConceptVisual key={concept.id} concept={concept} />

      <div className="pane">
        {concept.tables?.map((t, i) => (
          <div className="table-wrap" key={i}>
            <table>
              <caption><RichText text={t.title} /></caption>
              <thead><tr>{t.headers.map((h, j) => <th key={j} className={cellClass(h)}><RichText text={h} /></th>)}</tr></thead>
              <tbody>
                {t.rows.map((r, j) => <tr key={j}>{r.map((cell, k) => <td key={k} className={cellClass(cell)}><RichText text={cell} /></td>)}</tr>)}
              </tbody>
            </table>
          </div>
        ))}

        <h2>🎯 시험 포인트</h2>
        <ul>{concept.points.map((p, i) => <li key={i}><RichText text={p} /></li>)}</ul>
        <h2>⚠️ 함정</h2>
        <ul>{concept.traps.map((p, i) => <li key={i}><RichText text={p} /></li>)}</ul>

        {pages.length > 0 && (
          <>
            <h2>기본서에서 자세히</h2>
            <ul>{pages.map((p) => <li key={p.id}><Link to={'/book/' + p.id}>{p.page.id} {p.page.title}</Link></li>)}</ul>
          </>
        )}

        {concept.ref && <p className="muted small">근거: {concept.ref}</p>}
      </div>

      <div className="sticky-cta">
        {n > 0 ? (
          <Link className="btn primary" to={'/quiz/run?src=concept&id=' + concept.id}>이 개념 문제 풀기 ({n}문항)</Link>
        ) : (
          <p className="muted">이 개념의 문제는 준비 중이에요</p>
        )}
      </div>
    </section>
  );
}
