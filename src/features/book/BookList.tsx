import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { outline } from '../../book/outline';
import { hasPage } from '../../book/registry';
import type { SubjectId } from '../../content/types';
import { useProgress } from '../../store/progressStore';

/** 한 과목의 기본서 목차 */
export default function BookList({ subject }: { subject: SubjectId }) {
  const read = useProgress((s) => s.progress.read);
  return (
    <>
      <BookSearch />
      <div className="cards">
        {outline[subject].chapters.map((c) => {
          const done = c.pages.filter((p) => read?.[`${subject}/${p.id}`]?.on).length;
          return (
            <section key={c.n} className="card book-chapter">
              <h2>{c.n}장 {c.title} <small className="muted">{done}/{c.pages.length}</small></h2>
              <ol>
                {c.pages.map((p) => {
                  const id = `${subject}/${p.id}`;
                  const body = <><span className="no">{p.id}</span><span>{p.title}</span></>;
                  return (
                    <li key={p.id}>
                      {hasPage(id)
                        ? <Link to={'/book/' + id}>{body}{read?.[id]?.on && <span className="read-mark" role="img" aria-label="읽음">✓</span>}</Link>
                        : <span className="todo">{body}<small>준비 중</small></span>}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </>
  );
}

export function BookSearch({ initial = '' }: { initial?: string }) {
  const [q, setQ] = useState(initial);
  const go = useNavigate();
  return (
    <form className="book-search" role="search" onSubmit={(e) => { e.preventDefault(); const s = q.trim(); if (s) go(`/book/search?q=${encodeURIComponent(s)}`, { replace: !!initial }); }}>
      <input type="search" enterKeyHint="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="기본서에서 찾기" aria-label="기본서에서 찾기" />
      <button type="submit" className="btn">찾기</button>
    </form>
  );
}
