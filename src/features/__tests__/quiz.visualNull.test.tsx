import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { allQuestions, getConcept } from '../../content';

describe('visual: null 문항', () => {
  it('도해 없이 해설 단계만 보인다 (개념 도해로 대체되지 않음)', async () => {
    // 콘텐츠에는 도해를 끈 문항이 남아 있지 않아, 개념에 도해가 있는 문항의 도해를 잠시 끈다
    const q = allQuestions.find((x) => x.visual && getConcept(x.conceptIds[0])?.visual)!;
    expect(q).toBeDefined();
    const { visual } = q;
    q.visual = null;
    try {
      renderApp(`/quiz/run?src=question&id=${q.id}`);
      await userEvent.click(within(screen.getByRole('group', { name: '보기' })).getAllByRole('button')[q.answer]);
      await userEvent.click(screen.getByRole('button', { name: '확인' }));
      expect(screen.getByText('단계 1')).toBeInTheDocument();
      expect(document.querySelector('.solution svg')).toBeNull();
    } finally {
      q.visual = visual;
    }
  });
});
