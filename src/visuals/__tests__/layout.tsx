import { expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { conceptsBySubject, questionsBySubject, questionVisual } from '../../content';
import type { SubjectId, VisualSpec } from '../../content/types';
import { Visual } from '../Visual';
import { stops } from './sweep';
import { dotProblems, lineProblems, RAW_SUB, textProblems } from './textBoxes';

export interface Case { name: string; spec: VisualSpec; override?: Record<string, unknown> }

/** 한 과목의 개념 그림과, 문항의 그림을 처음 모습과 강조가 있는 해설 단계마다 */
export const subjectCases = (subject: SubjectId): Case[] => [
  ...conceptsBySubject(subject).flatMap(({ id, visual, moreVisuals = [] }) => [
    ...(visual ? [{ name: id, spec: visual }] : []),
    ...moreVisuals.map(({ label, spec }) => ({ name: `${id} ${label}`, spec })),
  ]),
  ...questionsBySubject(subject).flatMap((q) => {
    const spec = questionVisual(q);
    if (!spec) return [];
    return [{ name: q.id, spec }, ...q.steps.flatMap(({ highlight }, i) => (highlight ? [{ name: `${q.id} 단계 ${i + 1}`, spec, override: highlight }] : []))];
  }),
];

/** 버튼을 누르지 않은 상태와 하나씩 누른 상태마다, 슬라이더를 하나씩 처음부터 끝까지 옮기며 글자 자리를 본다 */
export function checkLayout({ spec, override }: Case) {
  const show = () => render(<Visual spec={spec} override={override} />);
  const problems = new Set<string>();
  const look = (c: HTMLElement, where: string) => {
    const svg = c.querySelector('svg')!;
    for (const p of [...textProblems(svg), ...lineProblems(svg), ...dotProblems(svg)]) problems.add(`[${where}] ${p}`);
    for (const el of c.querySelectorAll('figcaption, .viz-slider > span, button')) {
      if (RAW_SUB.test(el.textContent ?? '')) problems.add(`[${where}] 아래첨자를 바꾸지 않은 글자: ${el.textContent}`);
    }
  };
  const first = show();
  look(first.container, '처음');
  const buttons = first.container.querySelectorAll('button').length;
  first.unmount();
  for (let b = 0; b <= buttons; b++) {
    const { container, unmount } = show();
    if (b > 0) { fireEvent.click(container.querySelectorAll('button')[b - 1]); look(container, `버튼 ${b}`); }
    container.querySelectorAll<HTMLInputElement>('input[type=range]').forEach((input, s) => {
      const start = input.value;
      for (const value of stops(input)) {
        fireEvent.change(input, { target: { value: String(value) } });
        look(container, `버튼 ${b || '없음'}, 슬라이더 ${s + 1} = ${input.value}`);
      }
      fireEvent.change(input, { target: { value: start } });
    });
    unmount();
  }
  expect([...problems]).toEqual([]);
}
