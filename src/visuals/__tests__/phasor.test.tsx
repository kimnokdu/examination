import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Visual } from '../Visual';
import { crosses, type Segment } from '../common/spots';
import { lineProblems, textBoxes, textProblems } from './textBoxes';

const draw = (props: Record<string, unknown>) =>
  render(<Visual spec={{ type: 'phasor', props: { mode: 'syncGen', ...props } }} />);

/** 화살표 묶음(<g stroke>)의 시작점에서 화살촉 끝까지 */
const vectors = (svg: Element): Segment[] => [...svg.querySelectorAll('g[stroke] > line')].map((line) => {
  const tip = line.parentElement!.querySelector('polygon')?.getAttribute('points')!.split(' ')[0].split(',').map(Number);
  const at = (name: string) => Number(line.getAttribute(name));
  return [at('x1'), at('y1'), tip?.[0] ?? at('x2'), tip?.[1] ?? at('y2')];
});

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
          if (segs.some((s) => crosses([a.x0, a.y0, a.x1, a.y1], s))) bad.push(`${th}/${i / 10} ${a.text} ↔ 벡터`);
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

/** props 로 그린 페이저의 글자 문제와 글자 이름 */
const look = (props: Record<string, unknown>) => {
  const { container, unmount } = render(<Visual spec={{ type: 'phasor', props }} />);
  const svg = container.querySelector('svg')!;
  const out = { problems: [...textProblems(svg), ...lineProblems(svg)], names: textBoxes(svg).map((b) => b.text) };
  unmount();
  return out;
};

describe('페이저 글자는 어떤 값에서도 다른 글자와 선에 걸리지 않는다', () => {
  it('전압·전류: 위상차 1° 간격, θ 는 늘 보인다', () => {
    const bad: string[] = [];
    for (let deg = -90; deg <= 90; deg++) {
      const { problems, names } = look({ mode: 'vi', angleDeg: deg });
      bad.push(...problems.map((p) => `${deg}° ${p}`));
      if (deg !== 0 && !names.includes('θ')) bad.push(`${deg}° θ 없음`);
    }
    expect(bad).toEqual([]);
  });
  it('전력 삼각형: 개선 전후의 각', () => {
    const bad: string[] = [];
    for (let a = 5; a <= 80; a += 5) for (let b = 0; b <= a; b += 5) bad.push(...look({ mode: 'power', angleDeg: a, improveDeg: b }).problems.map((p) => `${a}°/${b}° ${p}`));
    expect(bad).toEqual([]);
  });
  it('RLC 직렬: X_L, X_C', () => {
    const bad: string[] = [];
    for (let l = 0; l <= 10; l++) for (let c = 0; c <= 10; c++) bad.push(...look({ mode: 'rlc', xl: l / 5, xc: c / 5 }).problems.map((p) => `${l / 5}/${c / 5} ${p}`));
    expect(bad).toEqual([]);
  });
});
