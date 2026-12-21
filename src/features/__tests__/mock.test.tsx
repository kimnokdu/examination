import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { emptyProgress } from '../../lib/progress';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { progressStore } from '../../store/progressStore';
import { allQuestions } from '../../content';
import { buildMockExam, timeLimitSec } from '../../lib/mockExam';
import { mulberry32 } from '../../lib/shuffle';

const exam = buildMockExam(allQuestions, 1, mulberry32(7));
const choice = (i: number) => within(screen.getByRole('group', { name: '보기' })).getAllByRole('button')[i];

describe('모의고사', () => {
  afterEach(() => vi.useRealTimers());

  it('시작 전 안내: 문항 수와 제한시간', () => {
    renderApp('/mock?n=1&seed=7');
    expect(screen.getByText(`${exam.length}문항 · 제한시간 ${Math.ceil(timeLimitSec(exam.length) / 60)}분`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '시작' })).toBeInTheDocument();
  });

  it('모두 맞히고 제출하면 합격, 기록 저장', async () => {
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    expect(screen.getByRole('timer')).toBeInTheDocument();
    for (let i = 0; i < exam.length; i++) {
      await userEvent.click(choice(exam[i].answer));
      if (i < exam.length - 1) await userEvent.click(screen.getByRole('button', { name: '다음' }));
    }
    await userEvent.click(screen.getByRole('button', { name: '제출' }));
    await userEvent.click(screen.getByRole('button', { name: '제출하기' }));
    expect(screen.getByText('합격')).toBeInTheDocument();
    expect(screen.getByText('평균 100점')).toBeInTheDocument();
    const p = progressStore.getState().progress;
    expect(p.mockHistory).toHaveLength(1);
    expect(p.records[exam[0].id].attempts).toBe(1);
  });

  it('타이머 만료와 수동 제출이 같은 순간에 겹쳐도 한 번만 기록', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await userEvent.click(choice(exam[0].answer));
    await userEvent.click(screen.getByRole('button', { name: '제출' }));
    const confirmBtn = screen.getByRole('button', { name: '제출하기' });
    // 한 번의 act 안에서(리렌더 전에) 타이머 만료와 수동 제출이 연달아 일어난다.
    act(() => {
      vi.advanceTimersByTime(timeLimitSec(exam.length) * 1000 + 1000);
      fireEvent.click(confirmBtn);
      fireEvent.click(confirmBtn);
    });
    const p = progressStore.getState().progress;
    expect(p.mockHistory).toHaveLength(1);
    expect(p.records[exam[0].id].attempts).toBe(1);
  });

  it('안 푼 문제 수를 확인 단계에서 알려준다', async () => {
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await userEvent.click(screen.getByRole('button', { name: '제출' }));
    expect(screen.getByText(`안 푼 문제 ${exam.length}개`)).toBeInTheDocument();
  });

  it('시간이 다 되면 자동 제출(안 푼 문제는 오답, 기록은 남기지 않음)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await act(async () => { vi.advanceTimersByTime(timeLimitSec(exam.length) * 1000 + 1000); });
    expect(screen.getByText('불합격')).toBeInTheDocument();
    expect(screen.getByText('시간 종료로 자동 제출되었어요')).toBeInTheDocument();
    expect(progressStore.getState().progress.records[exam[0].id]).toBeUndefined();
    expect(progressStore.getState().progress.mockHistory).toHaveLength(1);
  });

  it('중간에 나가면 아무것도 저장하지 않는다', async () => {
    const { unmount } = renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await userEvent.click(choice(0));
    unmount();
    expect(progressStore.getState().progress.mockHistory).toHaveLength(0);
    expect(Object.keys(progressStore.getState().progress.records)).toHaveLength(0);
  });

  it('결과에서 문항을 누르면 해설', async () => {
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await userEvent.click(screen.getByRole('button', { name: '제출' }));
    await userEvent.click(screen.getByRole('button', { name: '제출하기' }));
    await userEvent.click(screen.getByRole('button', { name: /^1번/ }));
    expect(screen.getByText('단계 1')).toBeInTheDocument();
  });

  it('주소의 seed가 바뀌면(같은 라우터에서) 새 시험으로 시작', async () => {
    progressStore.setState({ progress: emptyProgress() });
    render(
      <MemoryRouter initialEntries={['/mock?n=1&seed=7']}>
        <App />
        <Link to="/mock?n=1&seed=8">다른 시험</Link>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    expect(screen.getByRole('timer')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: '다른 시험' }));
    expect(screen.getByRole('button', { name: '시작' })).toBeInTheDocument();
    expect(screen.queryByRole('timer')).toBeNull();
  });

  it('n은 1~10으로 제한하고 잘못된 값은 5', () => {
    const count = (q: string) => {
      const { unmount } = renderApp('/mock?' + q);
      const t = screen.getByText(/문항 · 제한시간/).textContent;
      unmount();
      return t;
    };
    const per = (n: number) => buildMockExam(allQuestions, n, mulberry32(7)).length;
    const label = (n: number) => `${per(n)}문항 · 제한시간 ${Math.ceil(timeLimitSec(per(n)) / 60)}분`;
    expect(count('n=0&seed=7')).toBe(label(1));
    expect(count('n=-3&seed=7')).toBe(label(1));
    expect(count('n=99&seed=7')).toBe(label(10));
    expect(count('n=abc&seed=7')).toBe(label(5));
    expect(count('seed=7')).toBe(label(5));
  });

  it('seed가 정수가 아니면 시드 없이 출제(크래시 없음)', () => {
    renderApp('/mock?n=1&seed=1.5');
    expect(screen.getByRole('button', { name: '시작' })).toBeInTheDocument();
  });

  it('중간에 나간 뒤 시간이 지나도 저장·타이머 없음', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { unmount } = renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    act(() => { vi.advanceTimersByTime(timeLimitSec(exam.length) * 1000 + 5000); });
    expect(progressStore.getState().progress.mockHistory).toHaveLength(0);
  });
});
