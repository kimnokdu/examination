import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';

// 콘텐츠 양과 무관하게 "비어 있는" 상태를 검증하기 위해 조회 함수를 비운다.
vi.mock('../../content', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../content')>();
  return { ...orig, unitsOfSubject: () => [], questionsByConcept: () => [] };
});

describe('빈 콘텐츠 상태', () => {
  it('개념이 없는 과목은 준비 중 안내', () => {
    renderApp('/subjects/em');
    expect(screen.getByRole('heading', { name: '전기자기학' })).toBeInTheDocument();
    expect(screen.getByText(/준비 중/)).toBeInTheDocument();
  });

  it('문항이 없는 개념은 문제 풀기 링크 대신 안내', () => {
    renderApp('/concepts/em-gauss');
    expect(screen.queryByRole('link', { name: /이 개념 문제 풀기/ })).toBeNull();
    expect(screen.getByText('이 개념의 문제는 준비 중이에요')).toBeInTheDocument();
  });
});
