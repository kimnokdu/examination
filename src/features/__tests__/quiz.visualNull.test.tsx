import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { getQuestion } from '../../content';

describe('visual: null 문항', () => {
  it('도해 없이 해설 단계만 보인다 (개념 도해로 대체되지 않음)', async () => {
    const q = getQuestion('pw-q14')!;
    expect(q.visual).toBeNull();
    renderApp('/quiz/run?src=question&id=pw-q14');
    await userEvent.click(within(screen.getByRole('group', { name: '보기' })).getAllByRole('button')[q.answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(screen.getByText('단계 1')).toBeInTheDocument();
    expect(document.querySelector('.solution svg')).toBeNull();
  });
});
