import { describe, it, expect } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { renderApp } from '../../test/renderApp';
import { conceptsBySubject, questionsBySubject, subjects } from '../../content';
import { RichText } from '../../components/RichText';
import QuestionView from '../quiz/QuestionView';
import SolutionPanel from '../quiz/SolutionPanel';

/** 수식 밖에 $ 나 ** 가 그대로 보이는 글자 */
function rawTexts(root: Node): string[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: string[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent ?? '';
    if (/\$|\*\*/.test(text) && !n.parentElement?.closest('.katex')) out.push(text);
  }
  return out;
}

describe('화면에 수식 기호가 그대로 나오지 않는다', () => {
  it('짝이 안 맞는 기호는 잡고, 제대로 그린 수식은 넘어간다', () => {
    const { container } = render(<><RichText text="저항 $R$ 과 **전류**" /><p>{'남은 $R 과 **전류'}</p></>);
    expect(rawTexts(container)).toEqual(['남은 $R 과 **전류']);
    cleanup();
  });

  it.each(subjects.map((s) => s.id))('%s 개념', (subject) => {
    const bad: string[] = [];
    for (const c of conceptsBySubject(subject)) {
      const { container } = renderApp(`/concepts/${c.id}`);
      bad.push(...rawTexts(container).map((t) => `${c.id}: ${t}`));
      cleanup();
    }
    expect(bad).toEqual([]);
  });

  it.each(subjects.map((s) => s.id))('%s 문항과 해설', (subject) => {
    const bad: string[] = [];
    for (const q of questionsBySubject(subject)) {
      const { container } = render(
        <MemoryRouter>
          <QuestionView question={q} selected={q.answer} checked onSelect={() => {}} numberLabel="1 / 1" />
          <SolutionPanel question={q} shown={q.steps.length} onShow={() => {}} />
        </MemoryRouter>,
      );
      bad.push(...rawTexts(container).map((t) => `${q.id}: ${t}`));
      cleanup();
    }
    expect(bad).toEqual([]);
  });
});
