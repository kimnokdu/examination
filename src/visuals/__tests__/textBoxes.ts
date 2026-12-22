/** SVG 글자가 차지하는 상자를 어림한다(브라우저에서 잰 글자 244개로 맞춘 폭). jsdom 은 글자 크기를 계산하지 못한다. */
export interface TextBox { text: string; x0: number; x1: number; y0: number; y1: number }

const charWidth = (ch: string): number => {
  if (/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/.test(ch)) return 0.92;
  if (/[\u00B2\u00B3\u00B9\u2070-\u209F]/.test(ch)) return 0.4;
  if (/[0-9]/.test(ch)) return 0.55;
  if (/[A-Z\u0391-\u03A9]/.test(ch)) return 0.64;
  if (/[a-z\u03B1-\u03C9]/.test(ch)) return 0.52;
  if (/[ .,·:;'′|()[\]]/.test(ch)) return 0.3;
  return 0.62;
};

export const textWidth = (s: string, fontSize: number): number => [...s].reduce((w, ch) => w + charWidth(ch), 0) * fontSize;

export function textBoxes(svg: Element): TextBox[] {
  return [...svg.querySelectorAll('text')].filter((t) => t.textContent !== '').map((t) => {
    const text = t.textContent ?? '';
    const f = Number(t.getAttribute('font-size') ?? 12);
    const w = textWidth(text, f);
    const x = Number(t.getAttribute('x') ?? 0);
    const y = Number(t.getAttribute('y') ?? 0);
    const anchor = t.getAttribute('text-anchor') ?? 'start';
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { text, x0, x1: x0 + w, y0: y - 0.78 * f, y1: y + 0.18 * f };
  });
}

/** 글자 배치 문제를 문장으로 돌려준다(없으면 빈 배열). tol: 눈감아 주는 겹침(px) */
export function textProblems(svg: Element, tol = 2): string[] {
  const out: string[] = [];
  const [, , vw, vh] = (svg.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
  for (const t of svg.querySelectorAll('text')) {
    if (Number(t.getAttribute('font-size') ?? 12) < 11) out.push(`11 보다 작은 글자: ${t.textContent}`);
    if (t.closest('[transform]')) out.push(`transform 안의 글자: ${t.textContent}`);
    if (t.querySelector('tspan')) out.push(`tspan 을 쓴 글자: ${t.textContent}`);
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
