import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

describe('App', () => {
  it('하단 탭 5개를 보여준다', () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    const nav = screen.getByRole('navigation', { name: '주 메뉴' });
    for (const label of ['홈', '과목', '문제', '오답노트', '통계']) {
      expect(nav).toHaveTextContent(label);
    }
  });

  it('없는 경로는 찾을 수 없음 화면', () => {
    render(<MemoryRouter initialEntries={['/nope']}><App /></MemoryRouter>);
    expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
  });
});
