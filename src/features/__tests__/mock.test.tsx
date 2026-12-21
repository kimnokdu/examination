import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, screen, within } from '@testing-library/react';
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

  it('제출하기를 연타해도 한 번만 기록', async () => {
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await userEvent.click(choice(exam[0].answer));
    await userEvent.click(screen.getByRole('button', { name: '제출' }));
    await userEvent.dblClick(screen.getByRole('button', { name: '제출하기' }));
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

  it('주소의 seed가 바뀌면 새 시험으로 시작', async () => {
    const { unmount } = renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    expect(screen.getByRole('timer')).toBeInTheDocument();
    unmount();
    renderApp('/mock?n=1&seed=8');
    expect(screen.getByRole('button', { name: '시작' })).toBeInTheDocument();
  });
});
