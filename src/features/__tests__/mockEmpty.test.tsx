import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';

vi.mock('../../content', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../content')>();
  return { ...orig, allQuestions: [] };
});

describe('모의고사: 문항이 없을 때', () => {
  it('안내 문구를 보여주고 시작 버튼은 없다', () => {
    renderApp('/mock');
    expect(screen.getByText('출제할 문제가 아직 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '시작' })).toBeNull();
  });
});
