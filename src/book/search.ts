import type { PageAt } from './outline';
import { parsePage, type Block } from './parse';
import { loadPage, writtenPages } from './registry';

/** 찾은 곳. head 와 at 은 그 말이 나온 소제목과 그 자리(BookPage 의 ?at=) */
export interface Hit { page: PageAt; head?: string; at?: string; before: string; match: string; after: string }

const squeeze = (s: string) => s.toLowerCase().replace(/\s+/g, '');
/** 수식과 꾸밈을 걷어 낸 글 */
const plain = (s: string) => s.replace(/\$\$?[^$]*\$\$?/g, '…').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

function textOf(b: Block): string {
  switch (b.k) {
    case 'p': case 'h3': return plain(b.text);
    case 'ul': case 'ol': return b.items.map(plain).join(' ');
    case 'table': return [b.head, ...b.rows].map((r) => r.map(plain).join(' ')).join(' ');
    case 'box': return [plain(b.title), ...b.body.map(textOf), ...(b.answer ?? []).map(textOf)].join(' ');
    default: return '';
  }
}

export interface Part { head?: string; at?: string; text: string }
/** 소제목마다 끊은 글 */
export function partsOf(source: string): Part[] {
  const out: Part[] = [{ text: '' }];
  let n = 0;
  for (const b of parsePage(source).blocks) {
    if (b.k === 'h2') out.push({ head: b.text, at: `s${++n}`, text: '' });
    else out[out.length - 1].text += ` ${textOf(b)}`;
  }
  return out;
}

/** 띄어쓰기와 대소문자를 가리지 않고 찾아, 찾은 말의 앞뒤를 잘라 준다 */
export function cut(text: string, query: string, room = 38): Pick<Hit, 'before' | 'match' | 'after'> | null {
  const q = squeeze(query);
  const at: number[] = [];
  let packed = '';
  [...text].forEach((ch, i) => { if (/\s/.test(ch)) return; for (const c of ch.toLowerCase()) { packed += c; at.push(i); } });
  const from = q ? packed.indexOf(q) : -1;
  if (from < 0) return null;
  const chars = [...text];
  const [a, b] = [at[from], at[from + q.length - 1] + 1];
  return { before: (a > room ? '…' : '') + chars.slice(Math.max(0, a - room), a).join('').trimStart(), match: chars.slice(a, b).join(''), after: chars.slice(b, b + room).join('') };
}

/** 붙여 쓴 말로 먼저 찾고, 없으면 낱말이 모두 나오는 글에서 가장 긴 낱말의 자리를 보여 준다 */
export function look(text: string, query: string) {
  const whole = cut(text, query);
  if (whole) return whole;
  const words = query.trim().split(/\s+/).sort((a, b) => b.length - a.length);
  return words.length > 1 && words.every((w) => cut(text, w)) ? cut(text, words[0]) : null;
}

/** 제목에 있는 절, 소제목에 있는 곳, 본문에 있는 곳 차례. 본문은 한 절에서 두 곳까지 */
export function find(pages: { page: PageAt; parts: Part[] }[], query: string): Hit[] {
  const [titles, heads, bodies]: Hit[][] = [[], [], []];
  for (const { page, parts } of pages) {
    const t = look(page.page.title, query);
    if (t) titles.push({ page, ...t });
    let room = 2;
    for (const p of parts) {
      const h = p.head ? look(p.head, query) : null;
      if (h) { heads.push({ page, head: p.head, at: p.at, ...h }); continue; }
      const c = room > 0 ? look(p.text, query) : null;
      if (c) { room--; bodies.push({ page, head: p.head, at: p.at, ...c }); }
    }
  }
  return [...titles, ...heads, ...bodies];
}

let all: Promise<{ page: PageAt; parts: Part[] }[]> | undefined;
/** 기본서 전체를 받아 둔다. 처음 찾을 때 한 번만 한다 */
export function loadAll() {
  all ??= Promise.all(writtenPages.map(async (page) => ({ page, parts: partsOf(await loadPage(page.id)) })));
  all.catch(() => { all = undefined; });
  return all;
}
