import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Stars from '../../components/Stars';
import { getSubject, questionsByConcept, unitsOfSubject } from '../../content';
import { accuracyFor } from '../../lib/stats';
import { useProgress } from '../../store/progressStore';
import NotFound from '../NotFound';

export default function SubjectDetailPage() {
  const { subjectId = '' } = useParams();
  const subject = getSubject(subjectId);
  const records = useProgress((s) => s.progress.records);
  const units = useMemo(() => (subject ? unitsOfSubject(subject.id) : []), [subject]);
  if (!subject) return <NotFound />;

  return (
    <section className="page">
      <h1>{subject.name}</h1>
      {subject.note && <p className="muted small">{subject.note}</p>}
      {units.length === 0 && <p className="card muted">이 과목의 개념 카드는 준비 중이에요.</p>}
      <div className="cards">
        {units.map(({ unit, concepts }) => (
          <div key={unit}>
            <h2>{unit}</h2>
            <ul className="concept-list">
              {concepts.map((c) => {
                const ids = questionsByConcept(c.id).map((q) => q.id);
                const acc = accuracyFor(ids, records);
                return (
                  <li key={c.id}>
                    <Link className="card concept-link" to={'/concepts/' + c.id}>
                      <span>{c.title}</span>
                      <span className="meta">
                        <Stars n={c.frequency} />
                        <small className="muted">{ids.length}문항</small>
                        {acc.rate !== null && <small className="muted">정답률 {Math.round(acc.rate * 100)}%</small>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
