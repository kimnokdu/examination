import { afterEach, describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { progressStore } from '../../store/progressStore';
import { allQuestions } from '../../content';
import { saveMockRun } from '../../lib/mockRun';

describe('홈', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('첫 실행: 빈 상태 안내, NaN 없음, 시험일 설정 유도', () => {
    const { container } = renderApp('/');
    expect(screen.getByText(/아직 푼 문제가 없어요/)).toBeInTheDocument();
    expect(screen.getByLabelText('시험일')).toBeInTheDocument();
    expect(screen.getByText('오늘 복습할 문제가 없어요')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('시험일을 입력하면 D-day가 보인다', () => {
    renderApp('/');
    fireEvent.change(screen.getByLabelText('시험일'), { target: { value: '2099-01-01' } });
    expect(progressStore.getState().progress.examDate).toBe('2099-01-01');
    expect(screen.getByText(/^D-\d+$/)).toBeInTheDocument();
  });

  it('풀던 모의고사가 있으면 알려 주고, 끝난 시험이면 알리지 않는다', () => {
    const run = (minutesAgo: number) => {
      const startedAt = Date.now() - minutesAgo * 60_000;
      saveMockRun(localStorage, { v: 1, ids: allQuestions.slice(0, 5).map((q) => q.id), startedAt, index: 0, answers: {} });
      return startedAt;
    };
    run(1);
    const first = renderApp('/');
    expect(screen.getByText('풀던 모의고사가 있어요')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '이어서 풀기' })).toHaveAttribute('href', '/mock');
    first.unmount();

    const startedAt = run(60);
    const second = renderApp('/');
    expect(screen.getByText('제한시간이 끝난 모의고사가 있어요')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '채점하기' })).toHaveAttribute('href', '/mock');
    second.unmount();

    renderApp('/', { mockHistory: [{ id: `mock-${startedAt}`, at: startedAt, perSubject: [], average: 0, passed: false, durationSec: 1 }] });
    expect(screen.queryByText(/모의고사가 있어요/)).toBeNull();
  });

  it('복습할 문제 수와 과목별 정답률', () => {
    const q = allQuestions[0];
    renderApp('/', { records: { [q.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: 0 } } } });
    expect(screen.getByText('오늘 복습할 문제 1개')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '복습 시작' })).toHaveAttribute('href', '/quiz/run?src=review');
    expect(screen.getAllByText('0%').length).toBeGreaterThan(0);
  });

  it('앱을 켜 둔 채 날이 바뀌면, 다시 볼 때 복습 목록과 D-day 를 새로 센다', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 1, 22) });
    const dueAt = new Date(2027, 0, 2, 9).getTime();
    renderApp('/', { examDate: '2027-01-10', examDateAt: 1, records: { [allQuestions[0].id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt } } } });
    expect(screen.getByText('D-9')).toBeInTheDocument();
    expect(screen.getByText('오늘 복습할 문제가 없어요')).toBeInTheDocument();
    vi.setSystemTime(new Date(2027, 0, 2, 10));
    fireEvent(document, new Event('visibilitychange'));
    expect(screen.getByText('D-8')).toBeInTheDocument();
    expect(screen.getByText('오늘 복습할 문제 1개')).toBeInTheDocument();
  });

  it('이어서 학습 링크', () => {
    renderApp('/', { lastConceptId: 'em-gauss', lastConceptAt: 1 });
    expect(screen.getByRole('link', { name: /이어서 학습/ })).toHaveAttribute('href', '/concepts/em-gauss');
  });

  it('잘못된 시험일이 저장돼 있어도 NaN 없이 미설정 안내', () => {
    const { container } = renderApp('/', { examDate: 'abc' });
    expect(screen.getByText('시험일을 설정하면 D-day를 보여드려요')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('data-theme=dark 속성이 있어도 렌더링에 문제 없음', () => {
    document.documentElement.dataset.theme = 'dark';
    try {
      expect(() => renderApp('/')).not.toThrow();
    } finally {
      delete document.documentElement.dataset.theme;
    }
  });
});
