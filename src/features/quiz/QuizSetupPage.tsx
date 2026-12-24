import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SUBJECT_ORDER, getSubject, questionsByUnit, subjects, unitsOfSubject } from '../../content';
import type { SubjectId } from '../../content/types';

export default function QuizSetupPage() {
  const [subject, setSubject] = useState<SubjectId>('em');
  const units = unitsOfSubject(subject);

  return (
    <section className="page two">
      <h1>문제</h1>

      <div className="pane">
        <div className="card">
          <h2>단원별 연습</h2>
          <div className="seg" role="group" aria-label="과목 선택">
            {SUBJECT_ORDER.map((id) => (
              <button key={id} type="button" aria-pressed={subject === id} onClick={() => setSubject(id)}>
                {getSubject(id)?.short}
              </button>
            ))}
          </div>
          {units.length === 0 && <p className="muted">이 과목의 단원은 준비 중이에요</p>}
          <ul className="concept-list">
            {units.map(({ unit }) => {
              const n = questionsByUnit(subject, unit).length;
              return (
                <li key={unit}>
                  <Link
                    className="card concept-link"
                    to={`/quiz/run?src=unit&subject=${subject}&unit=${encodeURIComponent(unit)}`}
                  >
                    {unit} <small>{n}문항</small>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="pane">
        <div className="card">
          <h2>과목 랜덤</h2>
          <div className="stack">
            {subjects.map((s) => (
              <Link key={s.id} className="btn" to={`/quiz/run?src=subject&subject=${s.id}&n=10`}>{s.name} 랜덤 10문항</Link>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>미니 모의고사</h2>
          <div className="stack">
            <Link className="btn" to="/mock?n=5">과목당 5문항 (25문항 · 약 38분)</Link>
            <Link className="btn" to="/mock?n=10">과목당 10문항 (50문항 · 75분)</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
