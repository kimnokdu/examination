import { describe, it, expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { allConcepts, allQuestions } from '../../content';
import type { VisualSpec } from '../../content/types';
import { Visual } from '../Visual';
import { CHECKED_TYPES, SMOKE_CASES } from './cases';
import { RAW_SUB, textProblems } from './textBoxes';

interface Case { name: string; spec: VisualSpec; override?: Record<string, unknown> }
const checked = (spec: VisualSpec | null | undefined): spec is VisualSpec => !!spec && CHECKED_TYPES.has(spec.type);

const cases: Case[] = [
  ...SMOKE_CASES.filter(checked).map((spec) => ({ name: JSON.stringify(spec), spec })),
  ...allConcepts.flatMap(({ id, visual }) => (checked(visual) ? [{ name: id, spec: visual }] : [])),
  ...allQuestions.flatMap(({ id, visual, steps }) => (checked(visual)
    ? [{ name: id, spec: visual }, ...steps.map((s, i) => ({ name: `${id} 단계 ${i + 1}`, spec: visual, override: s.highlight }))]
    : [])),
];

describe('도해 글자가 서로 겹치거나 화면 밖으로 나가지 않는다', () => {
  it('겹친 글자와 화면 밖 글자를 찾아낸다', () => {
    const { container } = render(
      <svg viewBox="0 0 100 50"><text x={10} y={20}>전압</text><text x={14} y={22}>전류</text><text x={95} y={40}>화면 밖 글자</text></svg>,
    );
    expect(textProblems(container.querySelector('svg')!)).toEqual(['겹침: 전압 ↔ 전류', '화면 밖: 화면 밖 글자']);
  });

  it.each(cases)('$name', ({ spec, override }) => {
    const show = () => render(<Visual spec={spec} override={override} />);
    const problems = new Set<string>();
    const look = (c: HTMLElement, where: string) => {
      for (const p of textProblems(c.querySelector('svg')!)) problems.add(`[${where}] ${p}`);
      for (const el of c.querySelectorAll('figcaption, .viz-slider > span, button')) {
        if (RAW_SUB.test(el.textContent ?? '')) problems.add(`[${where}] 아래첨자를 바꾸지 않은 글자: ${el.textContent}`);
      }
    };
    const first = show();
    look(first.container, '처음');
    const buttons = first.container.querySelectorAll('button').length;
    first.unmount();
    // 버튼을 누르지 않은 상태와 하나씩 누른 상태마다, 슬라이더를 하나씩 처음부터 끝까지 9곳으로 옮겨 본다.
    for (let b = 0; b <= buttons; b++) {
      const { container, unmount } = show();
      if (b > 0) { fireEvent.click(container.querySelectorAll('button')[b - 1]); look(container, `버튼 ${b}`); }
      container.querySelectorAll<HTMLInputElement>('input[type=range]').forEach((input, s) => {
        const [min, max, start] = [Number(input.min), Number(input.max), input.value];
        for (let k = 0; k <= 8; k++) {
          fireEvent.change(input, { target: { value: String(min + ((max - min) * k) / 8) } });
          look(container, `버튼 ${b || '없음'}, 슬라이더 ${s + 1} = ${input.value}`);
        }
        fireEvent.change(input, { target: { value: start } });
      });
      unmount();
    }
    expect([...problems]).toEqual([]);
  });
});
