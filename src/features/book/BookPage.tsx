import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigationType, useParams, useSearchParams } from 'react-router-dom';
import { Blocks } from '../../book/Blocks';
import { FigName } from '../../book/FigFrame';
import { FigGuard } from '../../book/FigGuard';
import { allPages, pageInfo, type PageAt } from '../../book/outline';
import { parsePage, passages, type FigRef } from '../../book/parse';
import { figure, hasPage, loadPage, readyPage } from '../../book/registry';
import { Viz } from '../../book/Viz';
import { getConcept } from '../../content';
import { progressStore, useProgress } from '../../store/progressStore';
import NotFound from '../NotFound';

/** 기본서의 한 절 */
export default function BookPage() {
  const { subjectId, pageId } = useParams();
  const at = pageInfo(`${subjectId}/${pageId}`);
  return at && hasPage(at.id) ? <Page key={at.id} at={at} /> : <NotFound />;
}

function Page({ at }: { at: PageAt }) {
  const { id, page, chapter, part } = at;
  const [text, setText] = useState(() => readyPage(id));
  const [failed, setFailed] = useState(false);
  useEffect(() => progressStore.getState().setLastPage(id), [id]);
  useEffect(() => {
    if (text !== undefined || failed) return;
    let on = true;
    loadPage(id).then((t) => { if (on) setText(t); }, () => { if (on) setFailed(true); });
    return () => { on = false; };
  }, [id, text, failed]);

  // 찾기에서 소제목을 골라 왔으면 그 자리로 간다. 뒤로 돌아왔을 때는 브라우저가 보던 자리를 되살린다
  const spot = useSearchParams()[0].get('at');
  const back = useNavigationType() === 'POP';
  // 글을 처음 편 때 한 번만 옮긴다. 크게 보기를 여닫아도 주소가 바뀌기 때문이다
  const placed = useRef(false);
  useEffect(() => {
    if (text === undefined || placed.current) return;
    placed.current = true;
    if (spot && !back) document.getElementById(spot)?.scrollIntoView?.({ block: 'start' });
  }, [text, spot, back]);

  const list = useMemo(() => (text === undefined ? [] : passages(parsePage(text).blocks)), [text]);
  const heads = list.flatMap((s) => (s.before[0]?.k === 'h2' ? [{ id: s.id, text: s.before[0].text }] : []));
  return (
    <article className="page book">
      <header className="book-head">
        <p className="muted small"><Link to={`/subjects/${at.subject}?t=book`}>{part.name}</Link> · {chapter.n}장 {chapter.title}</p>
        <h1><span className="no">{page.id}</span> {page.title}</h1>
      </header>
      {failed && (
        <div className="card">
          <p>글을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p>
          <button type="button" className="btn" onClick={() => setFailed(false)}>다시 불러오기</button>
        </div>
      )}
      {list.map((s, i) => (
        <section key={s.id} id={s.id} className={s.fig ? 'passage with-fig' : 'passage'}>
          <div className="prose lead"><Blocks list={s.before} /></div>
          {s.fig && <div className="figcol" data-name={s.fig.name}><FigName.Provider value={s.fig.name}><FigGuard><Fig page={id} fig={s.fig} /></FigGuard></FigName.Provider></div>}
          {s.after.length > 0 && <div className="prose rest"><Blocks list={s.after} /></div>}
          {i === 0 && heads.length > 2 && (
            <nav className="book-toc" aria-label="이 절의 차례">
              {heads.map((h) => <button key={h.id} type="button" onClick={() => document.getElementById(h.id)?.scrollIntoView({ block: 'start' })}>{h.text}</button>)}
            </nav>
          )}
        </section>
      ))}
      {text !== undefined && <PageEnd at={at} />}
    </article>
  );
}

function Fig({ page, fig }: { page: string; fig: FigRef }) {
  if (fig.viz) return <Viz viz={fig.viz} />;
  const F = figure(page, fig.name);
  return F && <Suspense fallback={<div className="bookfig wait" />}><F /></Suspense>;
}

/** 절의 끝: 읽었다는 표시, 이어지는 요점 카드와 문제, 앞뒤 절 */
function PageEnd({ at }: { at: PageAt }) {
  const read = useProgress((s) => s.book.read[at.id]?.on ?? false);
  const i = allPages.indexOf(at);
  const [prev, next] = [allPages[i - 1], allPages[i + 1]].map((p) => (p?.subject === at.subject && hasPage(p.id) ? p : undefined));
  const cards = at.page.cards.flatMap((c) => getConcept(c) ?? []);
  return (
    <footer className="book-end">
      <button type="button" className={read ? 'btn' : 'btn primary'} aria-pressed={read} onClick={() => progressStore.getState().markRead(at.id, !read)}>{read ? '✓ 읽었어요' : '읽었어요'}</button>
      {at.page.quiz.length > 0 && <Link className="btn" to={`/quiz/run?src=page&id=${at.id}`}>이 절의 문제 풀기 ({at.page.quiz.length}문항)</Link>}
      {cards.length > 0 && <p>요점 카드: {cards.map((c, k) => <span key={c.id}>{k > 0 && ', '}<Link to={'/concepts/' + c.id}>{c.title}</Link></span>)}</p>}
      <nav aria-label="앞뒤 절">
        {prev && <Link className="card" to={'/book/' + prev.id}><small className="muted">앞 절</small><strong>{prev.page.id} {prev.page.title}</strong></Link>}
        {next && <Link className="card" to={'/book/' + next.id}><small className="muted">다음 절</small><strong>{next.page.id} {next.page.title}</strong></Link>}
      </nav>
    </footer>
  );
}
