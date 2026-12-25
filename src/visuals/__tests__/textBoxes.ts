import { crosses, inside, type Segment } from '../common/spots';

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

/** 도형의 테두리를 path 문법으로 */
function outline(el: Element): string {
  const n = (...names: string[]) => names.map((a) => Number(el.getAttribute(a) ?? 0));
  const oval = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}A${rx} ${ry} 0 0 0 ${x - rx} ${y}`;
  const points = (el.getAttribute('points') ?? '').trim().split(/\s+/).join('L');
  const [x1, y1, x2, y2] = n('x1', 'y1', 'x2', 'y2');
  const [x, y, w, h] = n('x', 'y', 'width', 'height');
  const [cx, cy, r, rx, ry] = n('cx', 'cy', 'r', 'rx', 'ry');
  switch (el.tagName) {
    case 'line': return `M${x1} ${y1}L${x2} ${y2}`;
    case 'polyline': return `M${points}`;
    case 'polygon': return `M${points}Z`;
    case 'rect': return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
    case 'circle': return oval(cx, cy, r, r);
    case 'ellipse': return oval(cx, cy, rx, ry);
    default: return el.getAttribute('d') ?? '';
  }
}

/** path 를 선분으로 편다(곡선은 36토막). 그림에 쓰인 명령 M·L·H·V·A·a·Q·C·Z 만 안다 */
export function flatten(d: string): Segment[] {
  if (/[^MLHVAaQCZe\d\s.,-]/.test(d)) throw new Error(`글자 검사가 모르는 path 명령: ${d}`);
  const out: Segment[] = [];
  let [x, y, sx, sy] = [0, 0, 0, 0];
  const to = (nx: number, ny: number) => { out.push([x, y, nx, ny]); [x, y] = [nx, ny]; };
  const curve = (at: (t: number) => number[]) => { for (let i = 1; i <= 36; i++) { const [nx, ny] = at(i / 36); to(nx, ny); } };
  for (const [, cmd, args] of d.matchAll(/([MLHVAaQCZ])([^MLHVAaQCZ]*)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);
    const [x0, y0] = [x, y];
    if (cmd === 'M') [x, y, sx, sy] = [n[0], n[1], n[0], n[1]];
    else if (cmd === 'L') to(n[0], n[1]);
    else if (cmd === 'H') to(n[0], y);
    else if (cmd === 'V') to(x, n[0]);
    else if (cmd === 'Z') to(sx, sy);
    else if (cmd === 'Q') curve((t) => [x0, y0].map((p, i) => (1 - t) ** 2 * p + 2 * t * (1 - t) * n[i] + t * t * n[2 + i]));
    else if (cmd === 'C') curve((t) => [x0, y0].map((p, i) => (1 - t) ** 3 * p + 3 * t * (1 - t) ** 2 * n[i] + 3 * t * t * (1 - t) * n[2 + i] + t ** 3 * n[4 + i]));
    else {
      // 호: 세로를 k 배로 늘려 원으로 만든 뒤 중심과 두 끝의 각을 구한다
      const [rx, ry, , large, sweep] = n;
      const [ex, ey] = cmd === 'a' ? [x0 + n[5], y0 + n[6]] : [n[5], n[6]];
      const k = rx / ry;
      const [hx, hy] = [(x0 - ex) / 2, ((y0 - ey) * k) / 2];
      const m = Math.sqrt(Math.max(0, rx ** 2 / (hx ** 2 + hy ** 2) - 1)) * (large === sweep ? -1 : 1);
      const [cx, cy] = [(x0 + ex) / 2 + m * hy, ((y0 + ey) * k) / 2 - m * hx];
      const a = Math.atan2(y0 * k - cy, x0 - cx);
      let da = Math.atan2(ey * k - cy, ex - cx) - a;
      if (sweep && da < 0) da += 2 * Math.PI;
      if (!sweep && da > 0) da -= 2 * Math.PI;
      curve((t) => [cx + rx * Math.cos(a + t * da), (cy + rx * Math.sin(a + t * da)) / k]);
    }
  }
  return out;
}

const shapes = (svg: Element) => [...svg.querySelectorAll('line, polyline, polygon, path, rect, circle, ellipse')].filter((el) => !el.closest('defs'));
const strokeOf = (el: Element) => el.closest('[stroke]')?.getAttribute('stroke') ?? 'none';
const widthOf = (el: Element) => Number(el.closest('[stroke-width]')?.getAttribute('stroke-width') ?? 1);

/** 도형의 테두리에서 clipPath 로 잘리지 않은 부분. 옮기고 돌린 것까지 셈한다 */
function segments(svg: Element, el: Element): Segment[] {
  let segs = flatten(outline(el));
  const moved = el.closest('[transform]')?.getAttribute('transform');
  if (moved) {
    const [dx, dy, deg] = /^translate\((\S+) (\S+)\) rotate\((\S+)\)$/.exec(moved)!.slice(1).map(Number);
    const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    segs = segs.map(([ax, ay, bx, by]) => [dx + ax * c - ay * s, dy + ax * s + ay * c, dx + bx * c - by * s, dy + bx * s + by * c]);
  }
  const id = /#([^)]+)/.exec(el.closest('[clip-path]')?.getAttribute('clip-path') ?? '')?.[1];
  if (!id) return segs;
  const [x, y, cw, ch] = ['x', 'y', 'width', 'height'].map((a) => Number(svg.querySelector(`[id="${id}"] rect`)!.getAttribute(a)));
  return segs.map((s) => inside([x, y, x + cw, y + ch], s)).filter((s) => s !== undefined);
}

/** 그려진 선: 선을 칠한 모든 도형의 테두리와 그 굵기. 눈금 격자(--line)는 뺀다 */
const strokes = (svg: Element): { s: Segment; w: number }[] => shapes(svg)
  .filter((el) => !['none', 'var(--line)'].includes(strokeOf(el)))
  .flatMap((el) => segments(svg, el).map((s) => ({ s, w: widthOf(el) })));

/** 그림의 테두리를 넘어 잘려 보이는 도형. 바탕에 까는 무늬(--line)와 선의 굵기는 셈하지 않는다. 일부러 자르는 것은 clipPath 로 자른다. tol: 눈감아 주는 넘침(px) */
export function edgeProblems(svg: Element, tol = 1): string[] {
  const [, , vw, vh] = (svg.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
  return shapes(svg).flatMap((el) => {
    const drawn = strokeOf(el) !== 'none';
    const fill = el.tagName === 'line' ? 'none' : el.closest('[fill]')?.getAttribute('fill') ?? 'black';
    if ((!drawn && fill === 'none') || [strokeOf(el), fill].includes('var(--line)')) return [];
    const over = segments(svg, el).reduce((m, [ax, ay, bx, by]) => Math.max(m, -ax, -ay, -bx, -by, ax - vw, bx - vw, ay - vh, by - vh), -Infinity);
    return over > tol ? [`그림 밖으로 나가 잘린다: ${el.tagName} ${drawn ? strokeOf(el) : fill}`] : [];
  });
}

/** 선이 지나가는 글자. tol: 눈감아 주는 겹침(px) */
export function lineProblems(svg: Element, tol = 1): string[] {
  const lines = strokes(svg);
  return textBoxes(svg)
    .filter((b) => lines.some(({ s, w }) => { const g = tol - w / 2; return crosses([b.x0 + g, b.y0 + g, b.x1 - g, b.y1 - g], s); }))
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
