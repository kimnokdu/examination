import { crosses, type Segment } from '../common/spots';

/** SVG 글자가 차지하는 상자. jsdom 은 글자 크기를 계산하지 못해 글자 폭 표로 어림한다. onFill: 칠한 도형 위에 일부러 쓴 글자 */
export interface TextBox { text: string; x0: number; x1: number; y0: number; y1: number; onFill: boolean }

/** 글자 폭[em]. 앱이 쓰는 글꼴 가운데 가장 넓은 맑은 고딕(Windows)을 브라우저에서 쟀다. 휴대폰 글꼴은 이보다 좁다 */
const WIDTHS: [number, string][] = [
  [0.25, ".,·:;'′|ijl"], [0.31, 'I()[]'], [0.36, ' frtJ⌈⌉'], [0.41, '°/-⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉'], [0.5, 'cksvxyzFLετ'],
  [0.57, '0123456789aeEPSTY∂'], [0.64, 'bdghnopquBCKRVXZαδηθμπσ'], [0.72, 'AGU−=+×÷~≤≥√∠Δφ'], [0.78, 'DHNOQwΦΩ'], [0.88, 'm%ω'], [0.95, 'MW→←↔'],
];
const EM = new Map(WIDTHS.flatMap(([em, chars]) => [...chars].map((ch): [string, number] => [ch, em])));

/** 표에 없는 글자(한글)는 1em */
export const textWidth = (s: string, fontSize: number): number => [...s].reduce((w, ch) => w + (EM.get(ch) ?? 1), 0) * fontSize;

/** 아래첨자를 svgSub 로 쓰지 않고 그대로 남긴 글자 */
export const RAW_SUB = /[_{}\u2090-\u209C\u1D62-\u1D6A]/;

const isSub = (n: Node) => n instanceof Element && n.getAttribute('font-size') === '0.75em';

export function textBoxes(svg: Element): TextBox[] {
  return [...svg.querySelectorAll('text')].filter((t) => t.textContent !== '').map((t) => {
    const text = t.textContent ?? '';
    const f = Number(t.getAttribute('font-size') ?? 12);
    const w = [...t.childNodes].reduce((sum, n) => sum + textWidth(n.textContent ?? '', isSub(n) ? f * 0.75 : f), 0);
    const drop = [...t.childNodes].some(isSub) ? 0.35 : 0.18;
    const x = Number(t.getAttribute('x') ?? 0);
    const y = Number(t.getAttribute('y') ?? 0);
    const anchor = t.getAttribute('text-anchor') ?? 'start';
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { text, x0, x1: x0 + w, y0: y - 0.78 * f, y1: y + drop * f, onFill: t.classList.contains('on-fill') };
  });
}

/** 글자 배치 문제를 문장으로 돌려준다(없으면 빈 배열). tol: 눈감아 주는 겹침(px) */
export function textProblems(svg: Element, tol = 2): string[] {
  const out: string[] = [];
  const [, , vw, vh] = (svg.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
  for (const t of svg.querySelectorAll('text')) {
    if (Number(t.getAttribute('font-size') ?? 12) < 11) out.push(`11 보다 작은 글자: ${t.textContent}`);
    if (t.closest('[transform]')) out.push(`transform 안의 글자: ${t.textContent}`);
    if (t.querySelector('tspan[x], tspan[y], tspan[dx]')) out.push(`자리를 따로 잡은 tspan: ${t.textContent}`);
    if (RAW_SUB.test(t.textContent ?? '')) out.push(`아래첨자를 svgSub 로 쓰지 않은 글자: ${t.textContent}`);
  }
  const boxes = textBoxes(svg);
  boxes.forEach((a, i) => {
    if (a.x0 < -tol || a.x1 > vw + tol || a.y0 < -tol || a.y1 > vh + tol) out.push(`화면 밖: ${a.text}`);
    for (const b of boxes.slice(i + 1)) {
      const dx = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const dy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (dx > tol && dy > tol) out.push(`겹침: ${a.text} ↔ ${b.text}`);
    }
  });
  return out;
}

/** clipPath 로 잘려 보이지 않는 점인가 */
function hidden(svg: Element, el: Element): (x: number, y: number) => boolean {
  const id = /#([^)]+)/.exec(el.getAttribute('clip-path') ?? '')?.[1];
  const rect = id && svg.querySelector(`[id="${id}"] rect`);
  if (!rect) return () => false;
  const [x0, y0, w, h] = ['x', 'y', 'width', 'height'].map((a) => Number(rect.getAttribute(a)));
  return (x, y) => x < x0 || x > x0 + w || y < y0 || y > y0 + h;
}

/** <line>, <polyline>, 그리고 직선 명령(M·L·H·V)만 쓴 <path> 의 보이는 선분. 호가 섞인 path 와 눈금 격자(--line)는 뺀다 */
function segments(svg: Element): Segment[] {
  const out: Segment[] = [];
  for (const el of svg.querySelectorAll('line, path, polyline')) {
    if (el.getAttribute('stroke') === 'var(--line)') continue;
    if (el.tagName === 'line') {
      out.push(['x1', 'y1', 'x2', 'y2'].map((a) => Number(el.getAttribute(a))) as Segment);
      continue;
    }
    const d = el.tagName === 'polyline' ? `M${el.getAttribute('points')!.trim().split(/\s+/).join('L')}` : el.getAttribute('d') ?? '';
    if (/[^MLHV\d\s.,-]/.test(d)) continue;
    const off = hidden(svg, el);
    let [x, y] = [0, 0];
    for (const [, cmd, args] of d.matchAll(/([MLHV])([^MLHV]*)/g)) {
      const n = args.trim().split(/[\s,]+/).map(Number);
      const [nx, ny] = cmd === 'H' ? [n[0], y] : cmd === 'V' ? [x, n[0]] : [n[0], n[1]];
      if (cmd !== 'M' && !(off(x, y) && off(nx, ny))) out.push([x, y, nx, ny]);
      [x, y] = [nx, ny];
    }
  }
  return out;
}

/** 선이 지나가는 글자. tol: 글자 상자를 안쪽으로 줄이는 폭(px) */
export function lineProblems(svg: Element, tol = 1): string[] {
  const segs = segments(svg);
  return textBoxes(svg)
    .filter((b) => segs.some((s) => crosses([b.x0 + tol, b.y0 + tol, b.x1 - tol, b.y1 - tol], s)))
    .map((b) => `선이 지나감: ${b.text}`);
}

/** 채운 작은 원(반지름 9 이하의 점)이 덮은 글자. 도형 위 글자(on-fill)는 뺀다. tol: 눈감아 주는 겹침(px) */
export function dotProblems(svg: Element, tol = 1.5): string[] {
  const dots = [...svg.querySelectorAll('circle')].filter((c) => Number(c.getAttribute('r')) <= 9 && c.closest('[fill]')?.getAttribute('fill') !== 'none');
  return textBoxes(svg).filter((b) => !b.onFill && dots.some((c) => {
    const [x, y, r] = ['cx', 'cy', 'r'].map((a) => Number(c.getAttribute(a)));
    return Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)) < r - tol;
  })).map((b) => `점이 가림: ${b.text}`);
}
