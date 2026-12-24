import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { allQuestions, unitOfQuestion } from '../../content';

describe('통계', () => {
  it('빈 상태: 안내, NaN 없음', () => {
    const { container } = renderApp('/stats');
    expect(screen.getByText(`푼 문제 0 / ${allQuestions.length}`)).toBeInTheDocument();
    expect(screen.getByText('2문제 이상 푼 단원 중에 틀린 문제가 있으면 보여드려요')).toBeInTheDocument();
    expect(screen.getByText('아직 모의고사 기록이 없어요')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('정답률·취약 단원·모의고사 기록', () => {
    const byUnit = new Map<string, typeof allQuestions>();
    for (const q of allQuestions) byUnit.set(q.subject + '/' + unitOfQuestion(q), [...(byUnit.get(q.subject + '/' + unitOfQuestion(q)) ?? []), q]);
    const [q1, q2] = [...byUnit.values()].find((g) => g.length >= 2)!;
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
    expect(screen.getByText(`${unitOfQuestion(q1)} · 0% (0/2)`)).toBeInTheDocument();
    expect(screen.queryByText('2문제 이상 푼 단원 중에 틀린 문제가 있으면 보여드려요')).toBeNull();
    expect(screen.getByText(/72\.5점/)).toBeInTheDocument();
    expect(screen.getByText('합격')).toBeInTheDocument();
  });

  it('모의고사 기록: 과목별 점수·과락 표시, 최신순, 1분 미만', () => {
    const { container } = renderApp('/stats', {
      mockHistory: [
        { id: 'old', at: new Date(2026, 10, 1).getTime(), perSubject: [], average: 50, passed: false, durationSec: 600 },
        {
          id: 'new', at: new Date(2026, 11, 1).getTime(), average: 55.5, passed: false, durationSec: 30,
          perSubject: [
            { subject: 'em', correct: 1, total: 5, score: 20 },
            { subject: 'pw', correct: 4, total: 5, score: 80 },
          ],
        },
      ],
    });
    expect(screen.getByText('20.0점')).toBeInTheDocument();
    expect(screen.getByText('80.0점')).toBeInTheDocument();
    expect(screen.getAllByText('과락')).toHaveLength(1);
    expect(screen.getByText(/1분 미만/)).toBeInTheDocument();
    const t = container.textContent!;
    expect(t.indexOf('2026.12.01')).toBeGreaterThan(-1);
    expect(t.indexOf('2026.12.01')).toBeLessThan(t.indexOf('2026.11.01'));
  });
});
