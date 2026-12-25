/**
 * 기본서 본문의 글 형식. 마크다운의 일부에 상자와 그림을 더했다.
 *   # 제목, ## 소제목, ### 작은 제목, 문단, - 목록, 1. 차례 목록, | 표 |
 *   $$ 식 $$ (한 줄에 하나)
 *   ::fig 이름 — 같은 폴더의 이름.tsx
 *   ::viz 종류 {속성} 제목 — 앱에 있던 도해(visuals/registry.ts)
 *   :::종류 제목 … ::: (종류: 정의, 알아 둘 것, 왜, 유도, 예제, 시험, 함정)
 *   예제 상자는 --- 아래가 풀이다. @check 식 = 값 은 상자 안에만 적는다. 화면에 나오지 않고 시험이 계산해 본다.
 * 여기 없는 표시와 자리가 틀린 표시는 넘기지 않고 오류를 던진다. 넘기면 기호가 그대로 보이거나 그림이 사라진다.
 */
export type Block =
  | { k: 'h2' | 'h3' | 'p'; text: string }
  | { k: 'ul' | 'ol'; items: string[] }
  | { k: 'table'; head: string[]; rows: string[][] }
  | { k: 'tex'; tex: string }
  | { k: 'fig'; fig: FigRef }
  | { k: 'box'; kind: BoxKind; title: string; body: Block[]; answer?: Block[]; checks: { expr: string; want: string }[] };
/** 본문에 넣는 그림: 기본서 그림이거나 앱에 있던 도해. name 은 크게 보기의 주소가 된다 */
export interface FigRef { name: string; viz?: { type: string; props: Record<string, unknown>; title: string } }
export const BOXES = { 정의: 'def', '알아 둘 것': 'know', 왜: 'why', 유도: 'derive', 예제: 'example', 시험: 'exam', 함정: 'trap' } as const;
export type BoxKind = keyof typeof BOXES;
export interface Page { title: string; blocks: Block[] }

const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((s) => s.trim().replace(/\\\|/g, '|'));

/** 제목은 차례와 찾기에도 글자 그대로 나온다 */
function title(text: string): string {
  const t = text.trim();
  if (/\$|\*\*|\]\(/.test(t)) throw new Error('제목에는 식, 굵은 글씨, 링크를 쓰지 못한다: ' + t);
  return t;
}
/** 줄 머리에 올 수 없는 것: 넷 이상의 #, 다른 꼴의 목록, 인용, 코드, 가로줄, 들여 쓴 표시 */
const WRONG = /^(#|[*+>] |>|-\S|```|~~~|===|\*{3,}\s*$|\s+(@|::|#|- |\d+\. |\|))/;

/** checks 가 없으면 상자 밖이다 */
function blocks(lines: string[], checks?: { expr: string; want: string }[]): Block[] {
  const out: Block[] = [];
  let i = 0;
  const special = /^(#{2,3} |- |\d+\. |\||\$\$|::|@)/;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith('@')) {
      const m = /^@check (.+)\s=\s([^=]+)$/.exec(line);
      if (!m) throw new Error('모르는 표시: ' + line);
      if (!checks) throw new Error('상자 밖의 @check: ' + line);
      checks.push({ expr: m[1].trim(), want: m[2].trim() }); i++; continue;
    }
    if (checks && line.startsWith('::')) throw new Error('상자 안에는 그림이나 상자를 넣지 못한다: ' + line);
    if (line.startsWith('## ')) { out.push({ k: 'h2', text: title(line.slice(3)) }); i++; continue; }
    if (line.startsWith('### ')) { out.push({ k: 'h3', text: line.slice(4).trim() }); i++; continue; }
    if (line.startsWith('::fig ')) { out.push({ k: 'fig', fig: { name: line.slice(6).trim() } }); i++; continue; }
    const viz = /^::viz (\w+)\s*(\{.*\})?\s*(.*)$/.exec(line);
    if (viz) { out.push({ k: 'fig', fig: { name: `viz${i}`, viz: { type: viz[1], props: JSON.parse(viz[2] ?? '{}'), title: viz[3].trim() } } }); i++; continue; }
    if (line.startsWith(':::')) {
      const head = line.slice(3).trim();
      const kind = (Object.keys(BOXES) as BoxKind[]).find((x) => head === x || head.startsWith(x + ' '));
      if (!kind) throw new Error('모르는 상자: ' + head);
      const end = lines.findIndex((l, j) => j > i && l.trim() === ':::');
      if (end < 0) throw new Error('닫지 않은 상자: ' + head);
      const inner = lines.slice(i + 1, end);
      const cut = kind === '예제' ? inner.findIndex((l) => l.trim() === '---') : -1;
      const ck: { expr: string; want: string }[] = [];
      out.push({
        k: 'box', kind, title: title(head.slice(kind.length)), checks: ck,
        body: blocks(cut < 0 ? inner : inner.slice(0, cut), ck), answer: cut < 0 ? undefined : blocks(inner.slice(cut + 1), ck),
      });
      i = end + 1; continue;
    }
    if (line.startsWith('::')) throw new Error('모르는 표시: ' + line);
    if (WRONG.test(line)) throw new Error('쓸 수 없는 줄 머리: ' + line);
    if (line.startsWith('$$')) {
      let tex = line; while (!/\$\$\s*$/.test(tex.slice(2)) && i + 1 < lines.length) tex += '\n' + lines[++i];
      tex = tex.trim();
      if (!/^\$\$[^$]+\$\$$/.test(tex)) throw new Error('따로 세운 식이 $$ 로 끝나지 않는다: ' + line);
      out.push({ k: 'tex', tex: tex.slice(2, -2).trim() }); i++; continue;
    }
    if (line.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]));
      const bar = rows[1]?.every((c) => /^:?-+:?$/.test(c));
      if (!bar || rows.some((r) => r.length !== rows[0].length)) throw new Error('표의 둘째 줄이 |---| 가 아니거나 칸 수가 다르다: ' + line);
      out.push({ k: 'table', head: rows[0], rows: rows.slice(2) }); continue;
    }
    const list = /^(- |\d+\. )/.exec(line);
    if (list) {
      const ul = list[0] === '- ';
      const items: string[] = [];
      while (i < lines.length && (ul ? /^- / : /^\d+\. /).test(lines[i])) {
        let t = lines[i++].replace(/^(- |\d+\. )/, '');
        while (i < lines.length && /^\s+\S/.test(lines[i]) && !WRONG.test(lines[i])) t += ' ' + lines[i++].trim();
        items.push(t);
      }
      out.push({ k: ul ? 'ul' : 'ol', items }); continue;
    }
    let p = line.trim(); i++;
    while (i < lines.length && lines[i].trim() && !special.test(lines[i]) && !WRONG.test(lines[i])) p += ' ' + lines[i++].trim();
    out.push({ k: 'p', text: p });
  }
  return out;
}

export function parsePage(src: string): Page {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const t = lines.findIndex((l) => l.startsWith('# '));
  return { title: title(lines[t].slice(2)), blocks: blocks(lines.slice(t + 1)) };
}

/** 화면에 놓는 묶음. 넓은 화면에서는 글이 왼쪽, 그 글의 그림이 오른쪽에 선다. */
export interface Passage { id: string; before: Block[]; fig?: FigRef; after: Block[] }
export function passages(bs: Block[]): Passage[] {
  const out: Passage[] = [];
  let cur: Passage = { id: 's0', before: [], after: [] };
  const push = () => { if (cur.before.length || cur.fig) out.push(cur); };
  let n = 0;
  for (const b of bs) {
    if (b.k === 'h2') { push(); cur = { id: `s${++n}`, before: [b], after: [] }; continue; }
    if (b.k === 'fig') {
      if (cur.fig) { push(); cur = { id: `s${n}b`, before: [], after: [] }; }
      cur.fig = b.fig; continue;
    }
    (cur.fig ? cur.after : cur.before).push(b);
  }
  push();
  return out;
}
