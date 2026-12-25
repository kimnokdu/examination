import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { find, loadAll, type Loaded } from '../../book/search';
import { BookSearch } from './BookList';

const SHOW = 40;

export default function BookSearchPage() {
  const q = useSearchParams()[0].get('q')?.trim() ?? '';
  const [book, setBook] = useState<Loaded>();
  const { key } = useLocation();
  useEffect(() => {
    let on = true;
    void loadAll().then((b) => { if (on) setBook(b); });
    return () => { on = false; };
  }, [key]); // 찾기를 누를 때마다(같은 말이어도) 받지 못한 절을 다시 받는다
  const hits = useMemo(() => (book && q ? find(book.pages, q) : []), [book, q]);
  const none = book?.pages.length === 0;
  return (
    <section className="page">
      <h1>기본서에서 찾기</h1>
      <BookSearch key={q} initial={q} />
      {none && <p className="card">글을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 찾아 주세요.</p>}
      {book && !none && book.missing > 0 && <p className="card">절 {book.missing}개는 불러오지 못해 빼고 찾았어요. 인터넷에 연결한 뒤 다시 찾으면 함께 찾아요.</p>}
      {book === undefined && <p className="muted">기본서를 펴는 중이에요</p>}
      {book && !none && q && <p className="muted" role="status">{hits.length === 0 ? `'${q}'이(가) 나오는 곳이 없어요` : `${hits.length}곳에서 찾았어요${hits.length > SHOW ? `. 앞의 ${SHOW}곳만 보여 줘요` : ''}`}</p>}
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
