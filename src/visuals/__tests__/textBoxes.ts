/** SVG 글자가 차지하는 상자를 어림한다(브라우저에서 잰 글자 244개로 맞춘 폭). jsdom 은 글자 크기를 계산하지 못한다. */
export interface TextBox { text: string; x0: number; x1: number; y0: number; y1: number }

const charWidth = (ch: string): number => {
  if (/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/.test(ch)) return 0.92;
  if (/[\u00B2\u00B3\u00B9\u2070-\u209F]/.test(ch)) return 0.4;
  if (/[0-9]/.test(ch)) return 0.55;
  if (/[A-Z\u0391-\u03A9]/.test(ch)) return 0.64;
  if (/[mw]/.test(ch)) return 0.88;
  if (/[a-z\u03B1-\u03C9]/.test(ch)) return 0.52;
  if (/[ .,·:;'′|()[\]]/.test(ch)) return 0.3;
  return 0.62;
};

export const textWidth = (s: string, fontSize: number): number => [...s].reduce((w, ch) => w + charWidth(ch), 0) * fontSize;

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
    return { text, x0, x1: x0 + w, y0: y - 0.78 * f, y1: y + drop * f };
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

/** <line> 과 직선 명령(M·L·H·V)만 쓴 <path> 의 선분. 호가 섞인 path 와 눈금 격자(--line)는 뺀다 */
function segments(svg: Element): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (const el of svg.querySelectorAll('line, path')) {
    if (el.getAttribute('stroke') === 'var(--line)') continue;
    if (el.tagName === 'line') {
      out.push(['x1', 'y1', 'x2', 'y2'].map((a) => Number(el.getAttribute(a))) as [number, number, number, number]);
      continue;
    }
    const d = el.getAttribute('d') ?? '';
    if (/[^MLHV\d\s.,-]/.test(d)) continue;
    let [x, y] = [0, 0];
    for (const [, cmd, args] of d.matchAll(/([MLHV])([^MLHV]*)/g)) {
      const n = args.trim().split(/[\s,]+/).map(Number);
      const [nx, ny] = cmd === 'H' ? [n[0], y] : cmd === 'V' ? [x, n[0]] : [n[0], n[1]];
      if (cmd !== 'M') out.push([x, y, nx, ny]);
      [x, y] = [nx, ny];
    }
  }
  return out;
}

/** 선이 지나가는 글자. tol: 글자 상자를 안쪽으로 줄이는 폭(px) */
export function lineProblems(svg: Element, tol = 1): string[] {
  const segs = segments(svg);
  return textBoxes(svg).filter((b) => segs.some(([ax, ay, bx, by]) => {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay)) * 2 + 1;
    return Array.from({ length: n + 1 }, (_, i) => i / n).some((t) => {
      const [x, y] = [ax + (bx - ax) * t, ay + (by - ay) * t];
      return x > b.x0 + tol && x < b.x1 - tol && y > b.y0 + tol && y < b.y1 - tol;
    });
  })).map((b) => `선이 지나감: ${b.text}`);
}

/** 채운 작은 원(반지름 9 이하의 점)이 덮은 글자. 도형 위 글자(on-fill)는 뺀다. tol: 눈감아 주는 겹침(px) */
export function dotProblems(svg: Element, tol = 1.5): string[] {
  const dots = [...svg.querySelectorAll('circle')].filter((c) => Number(c.getAttribute('r')) <= 9 && c.closest('[fill]')?.getAttribute('fill') !== 'none');
  const onFill = new Set([...svg.querySelectorAll('text.on-fill')].map((t) => t.textContent));
  return textBoxes(svg).filter((b) => !onFill.has(b.text) && dots.some((c) => {
    const [x, y, r] = ['cx', 'cy', 'r'].map((a) => Number(c.getAttribute(a)));
    return Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)) < r - tol;
  })).map((b) => `점이 가림: ${b.text}`);
}
