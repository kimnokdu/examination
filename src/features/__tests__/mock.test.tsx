import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { emptyProgress } from '../../lib/progress';
import userEvent from '@testing-library/user-event';
import { fakeWide } from '../../test/fakeWide';
import { renderApp } from '../../test/renderApp';
import { allQuestions } from '../../content';
import { buildMockExam, timeLimitSec } from '../../lib/mockExam';
import { forgetKeptStates } from '../../lib/keepState';
import { mulberry32 } from '../../lib/shuffle';
import { clearMockRun, MOCK_RUN_KEY, saveMockRun } from '../../lib/mockRun';
import { createProgressStore, progressStore } from '../../store/progressStore';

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

describe('같은 모의고사를 두 창에서 열었을 때', () => {
  const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
  const saved = () => JSON.parse(localStorage.getItem(MOCK_RUN_KEY) ?? 'null');
  const history = () => progressStore.getState().progress.mockHistory.map((m) => m.average);
  const allCorrect = Object.fromEntries(exam.map((q) => [q.id, q.answer]));
  let startedAt = 0;
  /** 다른 창이 시험을 저장한다 */
  const saveRun = (answers: Record<string, number>, over: { startedAt?: number; index?: number } = {}) =>
    saveMockRun(localStorage, { v: 1, ids: exam.map((q) => q.id), startedAt, index: 0, answers, ...over });
  /** 다른 창이 제출한다: 기록을 남기고 풀던 시험을 지운다 */
  const submitElsewhere = (average: number) => {
    createProgressStore({ storage: localStorage }).getState().addMockResult({ id: `mock-${startedAt}`, at: startedAt, perSubject: [], average, passed: true, durationSec: 1 });
    clearMockRun(localStorage);
  };
  const notify = () => act(() => { window.dispatchEvent(new StorageEvent('storage', { key: MOCK_RUN_KEY })); });
  const show = (state: DocumentVisibilityState) => act(() => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
    document.dispatchEvent(new Event('visibilitychange'));
  });
  /** 이 창에서 답 하나(오답)를 고른 시험을 이어 푼다 */
  const openHere = async () => {
    startedAt = Date.now() - 1000;
    saveRun({ [exam[0].id]: (exam[0].answer + 1) % 4 });
    renderApp('/mock?n=1&seed=7');
    await press('이어서 풀기');
  };
  const finishedElsewhere = () => expect(screen.getByText('풀던 시험이 다른 창에서 끝났거나 새 시험으로 바뀌었어요')).toHaveAttribute('role', 'status');

  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it('다른 창에서 더 푼 답까지 합쳐서 채점한다', async () => {
    await openHere();
    saveRun(allCorrect); // 이 창은 숨어 있어서 알림을 받지 못했다
    await press('제출');
    await press('제출하기');
    expect(screen.getByText('평균 100점')).toBeInTheDocument();
    expect(history()).toEqual([100]);
    expect(Object.values(progressStore.getState().progress.records).map((r) => r.lastResult)).toEqual(exam.map(() => 'correct'));
    expect(saved()).toBeNull();
  });

  it('시간이 끝나 자동으로 제출할 때도 다른 창의 답을 잃지 않는다', () => {
    vi.useFakeTimers();
    startedAt = Date.now();
    saveRun({});
    renderApp('/mock?n=1&seed=7');
    fireEvent.click(screen.getByRole('button', { name: '이어서 풀기' }));
    saveRun(allCorrect);
    act(() => { vi.advanceTimersByTime((timeLimitSec(exam.length) + 1) * 1000); });
    expect(screen.getByText('시간 종료로 자동 제출되었어요')).toBeInTheDocument();
    expect(history()).toEqual([100]);
  });

  it('다른 창이 답하면 이 창에도 보이고, 이 창의 위치와 답은 그대로다', async () => {
    await openHere();
    await press('다음');
    await userEvent.click(choice(2));
    saveRun({ [exam[0].id]: exam[0].answer });
    notify();
    expect(screen.getByText(`2 / ${exam.length}`)).toBeInTheDocument();
    expect(choice(2)).toHaveAttribute('aria-pressed', 'true');
    expect(saved().answers).toEqual({ [exam[0].id]: exam[0].answer, [exam[1].id]: 2 });
  });

  it('새로운 답이 없으면 다시 저장하지 않는다(두 창이 서로를 끝없이 깨우지 않게)', async () => {
    await openHere();
    saveRun({ [exam[0].id]: (exam[0].answer + 1) % 4 }, { index: 3 });
    notify();
    expect(saved().index).toBe(3);
  });

  it('다른 창이 제출하면 이 창은 시작 화면으로 돌아가고, 끝난 시험을 되살리지 않는다', async () => {
    await openHere();
    await press('제출');
    submitElsewhere(80);
    notify();
    finishedElsewhere();
    expect(screen.queryByText('풀던 모의고사가 있어요')).toBeNull();
    expect(saved()).toBeNull();
    expect(history()).toEqual([80]);
    await press('시작');
    expect(screen.getByText(`문항 목록 · 0/${exam.length} 답함`)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: '제출 확인' })).toBeNull();
  });

  it('알림을 받지 못한 채 제출해도 기록은 한 번만 남는다', async () => {
    await openHere();
    await press('제출');
    submitElsewhere(80);
    await press('제출하기');
    finishedElsewhere();
    expect(history()).toEqual([80]);
    expect(progressStore.getState().progress.records[exam[0].id]).toBeUndefined();
  });

  it('기록까지 끝난 시험이 저장소에 남아 있어도 이어 풀기로 나오지 않는다', () => {
    startedAt = Date.now() - 1000;
    saveRun({});
    renderApp('/mock?n=1&seed=7', { mockHistory: [{ id: `mock-${startedAt}`, at: startedAt, perSubject: [], average: 80, passed: true, durationSec: 1 }] });
    expect(screen.queryByText('풀던 모의고사가 있어요')).toBeNull();
  });

  it('다른 창에서 새 시험을 시작했으면 이 창의 시험은 접고, 새 시험을 지우지 않는다', async () => {
    await openHere();
    saveRun({}, { startedAt: startedAt + 500 });
    show('visible');
    finishedElsewhere();
    expect(screen.getByText('풀던 모의고사가 있어요')).toBeInTheDocument();
    expect(saved().startedAt).toBe(startedAt + 500);
    expect(history()).toEqual([]);
  });

  it('숨은 창은 시간이 끝나도 제출하지 않고, 다시 보일 때 제출한다', () => {
    vi.useFakeTimers();
    startedAt = Date.now();
    saveRun({});
    renderApp('/mock?n=1&seed=7');
    fireEvent.click(screen.getByRole('button', { name: '이어서 풀기' }));
    show('hidden');
    act(() => { vi.advanceTimersByTime((timeLimitSec(exam.length) + 5) * 1000); });
    expect(history()).toEqual([]);
    show('visible');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText('시간 종료로 자동 제출되었어요')).toBeInTheDocument();
    expect(history()).toEqual([0]);
  });
});

describe('모의고사 이어 풀기', () => {
  afterEach(() => vi.useRealTimers());

  const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
  const saved = () => JSON.parse(localStorage.getItem(MOCK_RUN_KEY) ?? 'null');

  it('답하고 나갔다 오면 같은 문항·같은 답에서 이어 푼다', async () => {
    const first = renderApp('/mock?n=1&seed=7');
    await press('시작');
    await press('다음');
    await userEvent.click(choice(2));
    first.unmount();
    renderApp('/mock?n=1&seed=8');
    expect(screen.getByRole('heading', { name: '풀던 모의고사가 있어요' })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`^1 / ${exam.length}문항 · 남은 시간 \\d\\d:\\d\\d$`))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '시작' })).not.toHaveClass('primary');
    expect(screen.getByText('새로 시작하면 풀던 시험은 지워져요')).toBeInTheDocument();
    await press('이어서 풀기');
    expect(screen.getByText(`2 / ${exam.length}`)).toBeInTheDocument();
    expect(choice(2)).toHaveAttribute('aria-pressed', 'true');
  });

  it('시간이 지난 시험은 채점하기 → 자동 제출, 기록 1건', async () => {
    const startedAt = Date.now() - (timeLimitSec(exam.length) + 60) * 1000;
    localStorage.setItem(MOCK_RUN_KEY, JSON.stringify({ v: 1, ids: exam.map((q) => q.id), startedAt, index: 0, answers: { [exam[0].id]: exam[0].answer } }));
    renderApp('/mock?n=1&seed=7');
    expect(screen.getByText(`1 / ${exam.length}문항 · 제한시간이 끝났어요`)).toBeInTheDocument();
    await press('채점하기');
    expect(screen.getByText('시간 종료로 자동 제출되었어요')).toBeInTheDocument();
    expect(progressStore.getState().progress.mockHistory).toHaveLength(1);
    expect(progressStore.getState().progress.records[exam[0].id].attempts).toBe(1);
    expect(saved()).toBeNull();
  });

  it('시작 화면을 켜 두어도 풀던 시험의 남은 시간이 줄어든다', () => {
    vi.useFakeTimers();
    localStorage.setItem(MOCK_RUN_KEY, JSON.stringify({ v: 1, ids: exam.map((q) => q.id), startedAt: Date.now() - (timeLimitSec(exam.length) - 2) * 1000, index: 0, answers: {} }));
    renderApp('/mock?n=1&seed=7');
    expect(screen.getByText(/남은 시간 00:02/)).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(2000); });
    expect(screen.getByText(/제한시간이 끝났어요/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '채점하기' })).toBeInTheDocument();
  });

  it('제출한 뒤에는 이어 풀 것이 없다', async () => {
    const first = renderApp('/mock?n=1&seed=7');
    await press('시작');
    expect(saved()).not.toBeNull();
    await press('제출');
    await press('제출하기');
    expect(saved()).toBeNull();
    first.unmount();
    forgetKeptStates(); // 앱을 다시 열었다
    renderApp('/mock?n=1&seed=7');
    expect(screen.queryByText('풀던 모의고사가 있어요')).toBeNull();
    expect(screen.getByRole('button', { name: '시작' })).toHaveClass('primary');
  });

  it('다른 창에서 이미 제출한 시험은 이어 풀 수 없다', async () => {
    const first = renderApp('/mock?n=1&seed=7');
    await press('시작');
    first.unmount();
    renderApp('/mock?n=1&seed=7');
    localStorage.removeItem(MOCK_RUN_KEY); // 다른 창이 제출하면서 지웠다
    await press('이어서 풀기');
    expect(screen.getByText('풀던 시험이 다른 창에서 끝났거나 새 시험으로 바뀌었어요')).toHaveAttribute('role', 'status');
    expect(screen.queryByText('풀던 모의고사가 있어요')).toBeNull();
    expect(screen.getByRole('button', { name: '시작' })).toHaveClass('primary');
  });


  it('새로 시작하면 풀던 시험을 바꾼다', async () => {
    const first = renderApp('/mock?n=1&seed=7');
    await press('시작');
    await userEvent.click(choice(0));
    first.unmount();
    renderApp('/mock?n=1&seed=8');
    await press('시작');
    expect(saved().ids).toEqual(buildMockExam(allQuestions, 1, mulberry32(8)).map((q) => q.id));
    expect(saved().answers).toEqual({});
  });

  it('좁은 화면의 번호판은 버튼 아래 접힌 목록에 있고, 마지막 문항에서만 제출이 강조된다', async () => {
    fakeWide(false);
    renderApp('/mock?n=1&seed=7');
    await press('시작');
    const summary = screen.getByText(`문항 목록 · 0/${exam.length} 답함`);
    const details = summary.closest('details')!;
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByRole('group', { name: '보기' }).compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('button', { name: '다음' })).toHaveClass('primary');
    expect(screen.getByRole('button', { name: '제출' })).not.toHaveClass('primary');
    await userEvent.click(summary);
    expect(details).toHaveAttribute('open');
    await press(`${exam.length}번 문제로 이동`);
    expect(screen.getByText(`문항 목록 · 0/${exam.length} 답함`).closest('details')).not.toHaveAttribute('open');
    expect(screen.getByRole('button', { name: '제출' })).toHaveClass('primary');
  });
});
