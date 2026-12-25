import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { writtenPages } from '../../book/registry';
import { conceptsBySubject, questionsBySubject, subjects } from '../../content';
import { progressRatio } from '../../lib/stats';
import { useProgress } from '../../store/progressStore';

export default function SubjectsPage() {
  const records = useProgress((s) => s.progress.records);
  const rows = useMemo(
    () => subjects.map((s) => {
      const qs = questionsBySubject(s.id);
      return { s, pages: writtenPages.filter((p) => p.subject === s.id).length, concepts: conceptsBySubject(s.id).length, questions: qs.length, ratio: progressRatio(qs, records) };
    }),
    [records],
  );
  return (
    <section className="page">
      <h1>과목</h1>
      <div className="cards">
        {rows.map(({ s, pages, concepts, questions, ratio }) => (
          <Link key={s.id} to={'/subjects/' + s.id} className="card subject-card" style={{ borderLeftColor: `var(${s.colorVar})` }}>
            <strong>{s.name}</strong>
            <span className="muted">{pages > 0 && `기본서 ${pages}절 · `}{pages > 0 ? '요점' : '개념'} {concepts}개 · 문제 {questions}문항</span>
            <div className="progress-track" role="img" aria-label={`진도 ${Math.round(ratio * 100)}%`}>
              <div className="progress-fill" style={{ width: `${Math.round(ratio * 100)}%`, background: `var(${s.colorVar})` }} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
