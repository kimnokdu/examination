import { afterEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { allQuestions } from '../../content';
import { DAY } from '../../lib/progress';

const [a, b, c] = allQuestions;
const now = Date.now();

describe('오답노트', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('빈 상태', () => {
    const { container } = renderApp('/review');
    expect(screen.getByText('오늘 복습할 문제가 없어요')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|undefined/);
  });

  it('탭별 개수와 목록, 없는 문항 ID는 무시', async () => {
    renderApp('/review', {
      records: {
        [a.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: now - 1 } },
        [b.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 1, dueAt: now + 3 * DAY } },
        [c.id]: { attempts: 1, correct: 1, lastResult: 'correct', lastAt: 0, bookmarked: true, bookmarkAt: 1 },
        'zz-q99': { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: 0 } },
      },
    });
    expect(screen.getByRole('button', { name: '오늘 복습 (1)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '오답 전체 (2)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '북마크 (1)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '모두 풀기' })).toHaveAttribute('href', '/quiz/run?src=review');
    await userEvent.click(screen.getByRole('button', { name: '오답 전체 (2)' }));
    expect(screen.getByText('3일 후')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '모두 풀기' })).toHaveAttribute('href', '/quiz/run?src=wrong');
    await userEvent.click(screen.getByRole('button', { name: '북마크 (1)' }));
    expect(screen.getAllByRole('link', { name: '풀기' })[0]).toHaveAttribute('href', `/quiz/run?src=question&id=${c.id}`);
  });

  it('앱을 켜 둔 채 복습할 때가 되면, 다시 볼 때 목록에 나온다', () => {
    vi.useFakeTimers({ toFake: ['Date'], now });
    renderApp('/review', { records: { [a.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: now + DAY } } } });
    expect(screen.getByRole('button', { name: '오늘 복습 (0)' })).toBeInTheDocument();
    vi.setSystemTime(now + DAY);
    fireEvent(document, new Event('visibilitychange'));
    expect(screen.getByRole('button', { name: '오늘 복습 (1)' })).toBeInTheDocument();
  });

  it('빈 탭 안내: 오답·북마크가 없을 때', async () => {
    renderApp('/review');
    await userEvent.click(screen.getByRole('button', { name: '오답 전체 (0)' }));
    expect(screen.getByText('틀린 문제가 없어요')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '북마크 (0)' }));
    expect(screen.getByText('북마크한 문제가 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '모두 풀기' })).toBeNull();
  });

  it('복습 탭: 기한 라벨과 단계 칩', () => {
    renderApp('/review', {
      records: {
        [a.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: now - 1 } },
        [b.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 1, dueAt: now - 1 } },
      },
    });
    expect(screen.getAllByText('오늘 복습')).toHaveLength(2); // 항목 기한 라벨 (탭 버튼 이름은 개수 포함)
    expect(screen.getByText('1일 복습')).toBeInTheDocument();
    expect(screen.getByText('3일 복습')).toBeInTheDocument();
  });
});
