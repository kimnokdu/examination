import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Rich } from '../components/RichText';
import { Tex } from '../components/Tex';
import { BOXES, type Block } from './parse';
import { hasPage } from './registry';

/** 글 속의 [요점 카드](c:em-gauss)와 [다른 절](p:mc/5-3) */
export const LINK = /\[([^\]]+)\]\(([cp]):([\w/-]+)\)/g;
function links(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    const [, name, kind, id] = m;
    // 아직 쓰지 않은 절은 글자로만 보인다
    out.push(text.slice(last, m.index), kind === 'p' && !hasPage(id) ? name : <Link key={m.index} to={(kind === 'c' ? '/concepts/' : '/book/') + id}>{name}</Link>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}
const Inline = ({ text }: { text: string }) => <Rich text={text} plain={links} />;

const HEAD: Record<string, string> = { def: '정의', know: '알아 둘 것', why: '왜 그럴까', derive: '식으로 확인하기', example: '예제', exam: '시험에 나오는 것', trap: '헷갈리기 쉬운 것' };

export function Blocks({ list }: { list: Block[] }) {
  return <>{list.map((b, i) => <One key={i} b={b} />)}</>;
}
function One({ b }: { b: Block }) {
  switch (b.k) {
    case 'h2': return <h2>{b.text}</h2>;
    case 'h3': return <h3><Inline text={b.text} /></h3>;
    case 'p': return <p><Inline text={b.text} /></p>;
    case 'ul': return <ul>{b.items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul>;
    case 'ol': return <ol>{b.items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol>;
    case 'tex': return <div className="book-tex"><Tex tex={b.tex} display /></div>;
    case 'table': return (
      <div className="table-wrap"><table>
        <thead><tr>{b.head.map((h, i) => <th key={i} scope="col"><Inline text={h} /></th>)}</tr></thead>
        <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row"><Inline text={c} /></th> : <td key={j}><Inline text={c} /></td>))}</tr>)}</tbody>
      </table></div>
    );
    case 'box': {
      const kind = BOXES[b.kind];
      if (kind === 'derive') return <details className="book-box derive"><summary>{HEAD.derive}{b.title && `: ${b.title}`}</summary><Blocks list={b.body} /></details>;
      return (
        <section className={'book-box ' + kind}>
          <h3>{HEAD[kind]}{b.title && <span> {b.title}</span>}</h3>
          <Blocks list={b.body} />
          {b.answer && <details><summary>풀이 보기</summary><Blocks list={b.answer} /></details>}
        </section>
      );
    }
    default: return null;
  }
}
