import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Visual } from '../Visual';
import { textBoxes, type TextBox } from './textBoxes';

const draw = (props: Record<string, unknown>) =>
  render(<Visual spec={{ type: 'phasor', props: { mode: 'syncGen', ...props } }} />);
type Seg = [number, number, number, number];

/** 화살표 묶음(<g stroke>)의 시작점에서 화살촉 끝까지 */
const vectors = (svg: Element): Seg[] => [...svg.querySelectorAll('g[stroke] > line')].map((line) => {
  const tip = line.parentElement!.querySelector('polygon')?.getAttribute('points')!.split(' ')[0].split(',').map(Number);
  const at = (name: string) => Number(line.getAttribute(name));
  return [at('x1'), at('y1'), tip?.[0] ?? at('x2'), tip?.[1] ?? at('y2')];
});

/** 선분이 글자 상자를 지나는가 */
const crosses = (b: TextBox, [ax, ay, bx, by]: Seg) => {
  let [lo, hi] = [0, 1];
  for (const [p, q] of [[ax - bx, ax - b.x0], [bx - ax, b.x1 - ax], [ay - by, ay - b.y0], [by - ay, b.y1 - ay]]) {
    if (p === 0) { if (q < 0) return false; } else if (p < 0) lo = Math.max(lo, q / p); else hi = Math.min(hi, q / p);
  }
  return lo < hi;
};

describe('동기발전기 페이저 글자', () => {
  it('V·I·E 글자는 화살표와 같은 색이고 강조도 따라간다', () => {
    const { container, unmount } = draw({ focus: ['E'] });
    const fill = (c: Element, label: string) => [...c.querySelectorAll('text')].find((t) => t.textContent === label)!.getAttribute('fill');
    const arrows = [...container.querySelectorAll('g[stroke]')].map((g) => g.getAttribute('stroke'));
    expect(fill(container, 'E')).toBe('var(--accent)');
    expect(arrows).toContain(fill(container, 'E'));
    unmount();
    const plain = draw({}).container;
    expect(new Set(['V', 'I', 'E'].map((l) => fill(plain, l))).size).toBe(3);
  });

  it('θ, Xs 를 어떻게 옮겨도 글자가 다른 글자나 벡터에 걸리지 않는다', () => {
    const bad: string[] = [];
    for (let th = -60; th <= 60; th += 5) {
      for (let i = 0; i <= 15; i++) {
        const { container, unmount } = draw({ angleDeg: th, xs: i / 10 });
        const svg = container.querySelector('svg')!;
        const boxes = textBoxes(svg);
        const segs = vectors(svg);
        boxes.forEach((a, k) => {
          if (segs.some((s) => crosses(a, s))) bad.push(`${th}/${i / 10} ${a.text} ↔ 벡터`);
          for (const b of boxes.slice(k + 1)) {
            if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) bad.push(`${th}/${i / 10} ${a.text} ↔ ${b.text}`);
          }
        });
        for (const l of ['V', 'I', 'E', 'δ']) if (!boxes.some((b) => b.text === l)) bad.push(`${th}/${i / 10} ${l} 없음`);
        unmount();
      }
    }
    expect(bad).toEqual([]);
  }, 60000);
});
