import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Stars from '../../components/Stars';
import { getSubject, questionsByConcept, unitsOfSubject } from '../../content';
import { accuracyFor } from '../../lib/stats';
import { useProgress } from '../../store/progressStore';
import { writtenPages } from '../../book/registry';
import { Seg } from '../../visuals/common/Seg';
import BookList from '../book/BookList';
import NotFound from '../NotFound';

const TABS = [{ value: 'book', label: '기본서' }, { value: 'cards', label: '요점 카드' }] as const;

export default function SubjectDetailPage() {
  const { subjectId = '' } = useParams();
  const subject = getSubject(subjectId);
  const records = useProgress((s) => s.progress.records);
  const units = useMemo(() => (subject ? unitsOfSubject(subject.id) : []), [subject]);
  const [search, setSearch] = useSearchParams();
  // 고르지 않았으면 마지막에 본 쪽을 편다
  const bookLast = useProgress(({ book, progress: p }) => (book.lastPageAt ?? 0) > (p.lastConceptAt ?? 0));
  if (!subject) return <NotFound />;
  const hasBook = writtenPages.some((p) => p.subject === subject.id);
  const tab = !hasBook ? 'cards' : search.get('t') === 'book' || search.get('t') === 'cards' ? search.get('t') : bookLast ? 'book' : 'cards';

  return (
    <section className="page">
      <h1>{subject.name}</h1>
      {subject.note && <p className="muted small">{subject.note}</p>}
      {hasBook && <div className="tabs"><Seg label="보기" options={TABS} value={tab as 'book' | 'cards'} onChange={(t) => setSearch({ t }, { replace: true })} /></div>}
      {tab === 'book' && <BookList subject={subject.id} />}
      {tab === 'cards' && units.length === 0 && <p className="card muted">이 과목의 개념 카드는 준비 중이에요.</p>}
      {tab === 'cards' && <div className="cards">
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
      </div>}
    </section>
  );
}
