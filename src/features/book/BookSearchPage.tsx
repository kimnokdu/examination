import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { find, loadAll } from '../../book/search';
import { BookSearch } from './BookList';

const SHOW = 40;

export default function BookSearchPage() {
  const q = useSearchParams()[0].get('q')?.trim() ?? '';
  const [pages, setPages] = useState<Awaited<ReturnType<typeof loadAll>> | 'fail'>();
  useEffect(() => {
    let on = true;
    loadAll().then((p) => { if (on) setPages(p); }, () => { if (on) setPages('fail'); });
    return () => { on = false; };
  }, []);
  const hits = useMemo(() => (Array.isArray(pages) && q ? find(pages, q) : []), [pages, q]);
  return (
    <section className="page">
      <h1>기본서에서 찾기</h1>
      <BookSearch key={q} initial={q} />
      {pages === 'fail' && <p className="card">글을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 찾아 주세요.</p>}
      {pages === undefined && <p className="muted">기본서를 펴는 중이에요</p>}
      {Array.isArray(pages) && q && <p className="muted" role="status">{hits.length === 0 ? `'${q}'이(가) 나오는 곳이 없어요` : `${hits.length}곳에서 찾았어요${hits.length > SHOW ? `. 앞의 ${SHOW}곳만 보여 줘요` : ''}`}</p>}
      <ul className="book-hits">
        {hits.slice(0, SHOW).map((h, i) => (
          <li key={i}>
            <Link className="card" to={`/book/${h.page.id}${h.at ? `?at=${h.at}` : ''}`}>
              <small className="muted">{h.page.part.name} {h.page.page.id} {h.page.page.title}{h.head && ` › ${h.head}`}</small>
              <span>{h.before}<mark>{h.match}</mark>{h.after}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
