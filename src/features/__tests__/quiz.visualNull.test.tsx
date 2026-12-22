import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { allQuestions, getConcept } from '../../content';

describe('visual: null 문항', () => {
  it('도해 없이 해설 단계만 보인다 (개념 도해로 대체되지 않음)', async () => {
    // 개념에는 도해가 있는데 문항에서 끈 경우를 고른다
    const q = allQuestions.find((x) => x.visual === null && getConcept(x.conceptIds[0])?.visual)!;
    expect(q).toBeDefined();
    renderApp(`/quiz/run?src=question&id=${q.id}`);
    await userEvent.click(within(screen.getByRole('group', { name: '보기' })).getAllByRole('button')[q.answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(screen.getByText('단계 1')).toBeInTheDocument();
    expect(document.querySelector('.solution svg')).toBeNull();
  });
});
