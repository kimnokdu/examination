import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { allQuestions } from '../../content';

describe('통계', () => {
  it('빈 상태: 안내, NaN 없음', () => {
    const { container } = renderApp('/stats');
    expect(screen.getByText(`푼 문제 0 / ${allQuestions.length}`)).toBeInTheDocument();
    expect(screen.getByText('2문제 이상 푼 단원이 생기면 취약 단원을 보여드려요')).toBeInTheDocument();
    expect(screen.getByText('아직 모의고사 기록이 없어요')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('정답률·취약 단원·모의고사 기록', () => {
    const [q1, q2] = allQuestions;
    renderApp('/stats', {
      records: {
        [q1.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0 },
        [q2.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0 },
        'zz-q99': { attempts: 3, correct: 3, lastResult: 'correct', lastAt: 0 },
      },
      mockHistory: [{ id: 'm1', at: new Date(2026, 11, 1).getTime(), perSubject: [], average: 72.5, passed: true, durationSec: 600 }],
    });
    expect(screen.getByText(`푼 문제 2 / ${allQuestions.length}`)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '취약 단원 Top 3' })).toBeInTheDocument();
    expect(screen.getByText(/72\.5점/)).toBeInTheDocument();
    expect(screen.getByText('합격')).toBeInTheDocument();
  });
});
