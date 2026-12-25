import { createElement } from 'react';
import { render } from '@testing-library/react';
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { extractMath } from '../../components/parseRich';
import { allConcepts, getConcept } from '../../content';
import type { VisualSpec } from '../../content/types';
import { visualRegistry } from '../../visuals/registry';
import { Visual } from '../../visuals/Visual';
import { LINK } from '../Blocks';
import { pageInfo } from '../outline';
import { parsePage, passages, type Block } from '../parse';
import { figure } from '../registry';
import { agrees, misstated, results, shows, unused } from './check';
import { chosen } from './chosen';

const SOURCES = import.meta.glob<string>('../*/*/*.md', { query: '?raw', import: 'default', eager: true });

const FIGURES = Object.keys(import.meta.glob('../*/*/*.tsx')).map((p) => p.slice(3, -4)); // 'mc/5/slip-torque'
const CODE = import.meta.glob<string>('../*/*/*.tsx', { query: '?raw', import: 'default', eager: true });
const VISUALS = import.meta.glob<string>('../../visuals/**/*.tsx', { query: '?raw', import: 'default', eager: true });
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
/** 식까지 모두 이은 글 */
const written = (bs: Block[]) => bs.flatMap(inside).flatMap((b) => (b.k === 'tex' ? [b.tex] : strings(b))).join(' ; ');
/** `type Props = … { … }` 의 중괄호 안. Props 가 없는 도해는 focus 만 받는다 */
function propsOf(code: string): string {
  const at = code.search(/^(?:type|interface) Props\b/m);
  if (at < 0) return '';
  const open = code.indexOf('{', at);
  let depth = 0;
  for (let i = open; i < code.length; i++) {
    if (code[i] === '{') depth++;
    else if (code[i] === '}' && --depth === 0) return code.slice(open, i + 1);
  }
  return '';
}
/** 앱에 있던 도해에 없는 속성. 속성은 컴포넌트의 Props 에 적힌 이름이라야 한다 */
function unknownProps(type: string, props: Record<string, unknown>): string[] {
  const name = visualRegistry[type as keyof typeof visualRegistry].name;
  const [, code] = Object.entries(VISUALS).find(([p]) => p.endsWith(`/${name}.tsx`))!;
  const declared = propsOf(code);
  return Object.keys(props).filter((k) => k !== 'focus' && !new RegExp(`\\b${k}\\??:`).test(declared));
}
/** 수식을 뺀 글자 수(빈칸 포함) */
const length = (texts: string[]) => texts.join(' ').replace(/\$[^$]*\$/g, '').length;

it('만든 그림은 모두 어느 절엔가 쓰인다', () => {
  const used = new Set(Object.entries(SOURCES).flatMap(([p, source]) => [...source.matchAll(/^::fig (\S+)/gm)].map(([, name]) => (name.includes('/') ? name : p.slice(3, p.lastIndexOf('/') + 1) + name))));
  expect(FIGURES.filter((f) => chosen(f) && !used.has(f))).toEqual([]);
});

it('도해에 없는 속성을 알아챈다', () => {
  expect(unknownProps('lineCharge', { lambda: 2, r: 1, focus: 'r' })).toEqual([]);
  expect(unknownProps('lineCharge', { radius: 1 })).toEqual(['radius']);
  // 파일의 다른 곳에 있는 이름은 속성이 아니다
  expect(unknownProps('lineCharge', { x: 1, label: 'a' })).toEqual(['x', 'label']);
  // 카드가 부르는 도해는 모두 맞다
  for (const c of allConcepts) for (const v of [c.visual, ...(c.moreVisuals ?? []).map((m) => m.spec)]) if (v) expect(unknownProps(v.type, v.props ?? {}), `${c.id} ${v.type}`).toEqual([]);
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
    for (const t of texts) expect(t.replace(/\$[^$]*\$/g, '').replace(/\*\*[^*]+\*\*/g, '').replace(LINK, '$1')).not.toMatch(/\$|\*|\]\s*\(|::|@check|`|~~|<\/?[a-z][^<]*>|TODO|undefined/);
  });
  it('부르는 그림과 링크가 모두 있다', () => {
    for (const b of all) if (b.k === 'fig') expect(b.fig.viz ? b.fig.viz.type in visualRegistry && b.fig.viz.title !== '' : figure(id, b.fig.name) !== null, b.fig.name).toBe(true);
    for (const b of all) if (b.k === 'fig' && b.fig.viz) expect(unknownProps(b.fig.viz.type, b.fig.viz.props), `${b.fig.viz.type} 에 없는 속성`).toEqual([]);
    for (const b of all) if (b.k === 'fig' && b.fig.viz) {
      const { container, unmount } = render(createElement(Visual, { spec: { type: b.fig.viz.type, props: b.fig.viz.props } as VisualSpec }));
      expect(container.innerHTML, b.fig.viz.type).not.toMatch(/표시할 수 없습니다|NaN|undefined|Infinity/);
      unmount();
    }
    // 크게 보기는 이름으로 여닫는다. 같은 그림을 두 번 부르면 둘이 함께 열린다
    const names = all.flatMap((b) => (b.k === 'fig' ? [b.fig.name.split('/').pop()] : []));
    expect(names.filter((n, i) => names.indexOf(n) !== i), '두 번 부른 그림').toEqual([]);
    for (const t of texts) for (const [, , kind, to] of t.matchAll(LINK)) expect(kind === 'c' ? getConcept(to) : pageInfo(to), to).toBeTruthy();
  });
  it('예제의 계산이 맞다', () => {
    const boxes = all.flatMap((b) => (b.k === 'box' ? [b] : []));
    for (const b of boxes) for (const c of b.checks) expect(agrees(c.expr, c.want), `${b.title}: ${c.expr} = ${c.want}`).toBe(true);
    // 숫자를 묻는 예제에는 계산을 적어 둔다
    for (const b of boxes) if (b.kind === '예제' && /몇|얼마|구하/.test(b.body.flatMap(strings).join(' ')) && /\d/.test(b.body.flatMap(strings).join(' '))) expect(b.checks.length, `계산이 없는 예제: ${b.title}`).toBeGreaterThan(0);
  });
  it('확인한 값과 읽는 사람이 보는 수가 같다', () => {
    const whole = written(page.blocks);
    for (const b of all) {
      if (b.k !== 'box' || b.checks.length === 0) continue;
      const answer = b.kind === '예제' ? written(b.answer ?? []) : whole;
      expect(b.checks.filter((c) => !shows(answer, c.want)).map((c) => c.want), `${b.kind} ${b.title}: @check 에만 있고 글에는 없는 값`).toEqual([]);
      if (b.kind !== '예제') continue;
      expect(unused(written(b.body), b.checks), `예제 ${b.title}: 물음에 있는데 @check 에 없는 수`).toEqual([]);
      expect(unused(results(answer), b.checks), `예제 ${b.title}: 풀이의 = 뒤에 있는데 @check 에 없는 값`).toEqual([]);
      expect(misstated(answer, written(b.body), b.checks), `예제 ${b.title}: 단위를 붙인 답이나 굵은 수가 @check 의 답과 다르다`).toEqual([]);
    }
  });
  it('기본서 한 절의 짜임을 갖췄다', () => {
    const kinds = all.flatMap((b) => (b.k === 'box' ? [b.kind] : []));
    expect(kinds.filter((k) => k === '예제').length, '예제').toBeGreaterThanOrEqual(2);
    expect(kinds, '정리').toEqual(expect.arrayContaining(['시험', '함정']));
    expect(all.filter((b) => b.k === 'fig').length, '그림').toBeGreaterThanOrEqual(2);
    const moves = all.some((b) => b.k === 'fig' && !b.fig.viz && /<Stage\b|\buseClock\(/.test(CODE[`../${b.fig.name.includes('/') ? b.fig.name : `${subject}/${chapter}/${b.fig.name}`}.tsx`] ?? ''));
    expect(moves, '3D이거나 움직이는 그림(Stage 나 useClock)이 하나는 있어야 한다').toBe(true);
    expect(all.filter((b) => b.k === 'h2').length, '소제목').toBeGreaterThanOrEqual(3);
    expect(length(texts), '글 분량').toBeGreaterThanOrEqual(3500);
    for (const b of all) if (b.k === 'box' && b.kind === '예제') expect(b.answer?.length, `풀이가 없는 예제: ${b.title}`).toBeGreaterThan(0);
    const each = passages(page.blocks).filter((s) => s.fig).map((s) => s.id.replace('b', ''));
    expect(each.filter((s, i) => each.indexOf(s) !== i), '소제목(##) 하나에 그림은 하나만 넣는다').toEqual([]);
    for (const s of passages(page.blocks)) if (s.fig) expect(length(s.before.flatMap(inside).flatMap(strings)), `그림 앞에 설명이 없다: ${s.fig.name}`).toBeGreaterThan(40);
  });
});
