import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { allQuestions, getConcept } from '../../content';
import { Visual } from '../../visuals/Visual';

describe('그림이 따로 없는 문항', () => {
  it('첫 관련 개념의 그림으로 해설한다', async () => {
    const q = allQuestions.find((x) => !x.visual)!;
    const own = render(<Visual spec={getConcept(q.conceptIds[0])!.visual!} />);
    const picture = own.container.querySelector('svg')!.getAttribute('aria-label');
    own.unmount();

    renderApp(`/quiz/run?src=question&id=${q.id}`);
    await userEvent.click(within(screen.getByRole('group', { name: '보기' })).getAllByRole('button')[q.answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(document.querySelector('.solution svg')).toHaveAttribute('aria-label', picture);
  });
});
