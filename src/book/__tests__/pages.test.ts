import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { extractMath } from '../../components/parseRich';
import { getConcept } from '../../content';
import { visualRegistry } from '../../visuals/registry';
import { LINK } from '../Blocks';
import { pageInfo } from '../outline';
import { parsePage, passages, type Block } from '../parse';
import { figure } from '../registry';
import { agrees } from './check';
import { chosen } from './chosen';

const SOURCES = import.meta.glob<string>('../*/*/*.md', { query: '?raw', import: 'default', eager: true });

const FIGURES = Object.keys(import.meta.glob('../*/*/*.tsx')).map((p) => p.slice(3, -4)); // 'mc/5/slip-torque'
const WRITTEN = Object.entries(SOURCES).filter(([p]) => chosen(p.slice(3)));

const inside = (b: Block): Block[] => (b.k === 'box' ? [b, ...b.body.flatMap(inside), ...(b.answer ?? []).flatMap(inside)] : [b]);
function strings(b: Block): string[] {
  switch (b.k) {
    case 'h2': case 'h3': case 'p': return [b.text];
    case 'ul': case 'ol': return b.items;
    case 'table': return [...b.head, ...b.rows.flat()];
    case 'box': return [b.title];
    case 'fig': return b.fig.viz ? [b.fig.viz.title] : [];
    default: return [];
  }
}
/** 수식을 뺀 글자 수(빈칸 포함) */
const length = (texts: string[]) => texts.join(' ').replace(/\$[^$]*\$/g, '').length;

it('만든 그림은 모두 어느 절엔가 쓰인다', () => {
  const used = new Set(Object.entries(SOURCES).flatMap(([p, source]) => [...source.matchAll(/^::fig (\S+)/gm)].map(([, name]) => (name.includes('/') ? name : p.slice(3, p.lastIndexOf('/') + 1) + name))));
  expect(FIGURES.filter((f) => chosen(f) && !used.has(f))).toEqual([]);
});

describe.each(WRITTEN)('%s', (path, source) => {
  const [, subject, chapter, file] = /\.\.\/(\w+)\/(\d+)\/(.+)\.md$/.exec(path)!;
  const id = `${subject}/${file}`;
  const page = parsePage(source);
  const all = page.blocks.flatMap(inside);
  const texts = all.flatMap(strings);

  it('목차에 있는 절이고 제목이 같다', () => {
    const at = pageInfo(id);
    expect(at?.chapter.n).toBe(Number(chapter));
    expect(page.title).toBe(at?.page.title);
  });
  it('수식이 모두 그려진다', () => {
    const math = [...texts.flatMap(extractMath), ...all.flatMap((b) => (b.k === 'tex' ? [{ tex: b.tex, display: true }] : []))];
    for (const m of math) expect(() => katex.renderToString(m.tex, { displayMode: m.display, throwOnError: true, strict: 'error' }), m.tex).not.toThrow();
  });
  it('글에 남은 표시가 없다', () => {
    for (const t of texts) expect(t.replace(/\$[^$]*\$/g, '').replace(/\*\*[^*]+\*\*/g, '').replace(LINK, '$1')).not.toMatch(/\$|\*\*|\]\(|::|TODO|undefined/);
  });
  it('부르는 그림과 링크가 모두 있다', () => {
    for (const b of all) if (b.k === 'fig') expect(b.fig.viz ? b.fig.viz.type in visualRegistry && b.fig.viz.title !== '' : figure(id, b.fig.name) !== null, b.fig.name).toBe(true);
    for (const t of texts) for (const [, , kind, to] of t.matchAll(LINK)) expect(kind === 'c' ? getConcept(to) : pageInfo(to), to).toBeTruthy();
  });
  it('예제의 계산이 맞다', () => {
    const boxes = all.flatMap((b) => (b.k === 'box' ? [b] : []));
    for (const b of boxes) for (const c of b.checks) expect(agrees(c.expr, c.want), `${b.title}: ${c.expr} = ${c.want}`).toBe(true);
    // 숫자를 묻는 예제에는 계산을 적어 둔다
    for (const b of boxes) if (b.kind === '예제' && /몇|얼마|구하/.test(b.body.flatMap(strings).join(' ')) && /\d/.test(b.body.flatMap(strings).join(' '))) expect(b.checks.length, `계산이 없는 예제: ${b.title}`).toBeGreaterThan(0);
  });
  it('기본서 한 절의 짜임을 갖췄다', () => {
    const kinds = all.flatMap((b) => (b.k === 'box' ? [b.kind] : []));
    expect(kinds.filter((k) => k === '예제').length, '예제').toBeGreaterThanOrEqual(2);
    expect(kinds, '정리').toEqual(expect.arrayContaining(['시험', '함정']));
    expect(all.filter((b) => b.k === 'fig').length, '그림').toBeGreaterThanOrEqual(2);
    expect(all.filter((b) => b.k === 'h2').length, '소제목').toBeGreaterThanOrEqual(3);
    expect(length(texts), '글 분량').toBeGreaterThanOrEqual(3500);
    for (const b of all) if (b.k === 'box' && b.kind === '예제') expect(b.answer?.length, `풀이가 없는 예제: ${b.title}`).toBeGreaterThan(0);
    for (const s of passages(page.blocks)) if (s.fig) expect(length(s.before.flatMap(inside).flatMap(strings)), `그림 앞에 설명이 없다: ${s.fig.name}`).toBeGreaterThan(40);
  });
});
