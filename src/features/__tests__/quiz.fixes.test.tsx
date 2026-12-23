import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HashRouter } from 'react-router-dom';
import App from '../../App';
import { renderApp } from '../../test/renderApp';
import { questionsByConcept } from '../../content';

vi.mock('../../visuals/Visual', () => ({
  Visual: ({ override }: { override?: unknown }) => <div data-testid="visual">{JSON.stringify(override ?? null)}</div>,
}));

const qs = questionsByConcept('em-gauss');
const choiceButtons = () => within(screen.getByRole('group', { name: '보기' })).getAllByRole('button');

describe('문제 풀이 보완', () => {
  it('확인 더블클릭: 해설이 그대로 보이고 다음 문제로 넘어가지 않는다', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    await userEvent.click(choiceButtons()[qs[0].answer]);
    await userEvent.dblClick(screen.getByRole('button', { name: '확인' }));
    expect(screen.getByText('정답입니다')).toBeInTheDocument();
    expect(screen.getByText(`1 / ${qs.length}`)).toBeInTheDocument();
  });

  it('마지막 문제에서 확인 더블클릭해도 결과 화면으로 가지 않는다', async () => {
    renderApp(`/quiz/run?src=question&id=${qs[0].id}`);
    await userEvent.click(choiceButtons()[qs[0].answer]);
    await userEvent.dblClick(screen.getByRole('button', { name: '확인' }));
    expect(screen.getByText('정답입니다')).toBeInTheDocument();
    expect(screen.queryByText('1 / 1 정답')).toBeNull();
  });

  it('결과 화면의 다시 풀기는 해당 문제 한 개짜리 세션을 새로 시작한다', async () => {
    const q = qs[0];
    renderApp('/quiz/run?src=review', {
      records: { [q.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: 1 } } },
    });
    await userEvent.click(choiceButtons()[(q.answer + 1) % 4]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    await userEvent.click(screen.getByRole('button', { name: '결과 보기' }));
    expect(screen.getByText('0 / 1 정답')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: '다시 풀기' }));
    expect(screen.queryByText('0 / 1 정답')).toBeNull();
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '확인' })).toBeDisabled();
  });

  it('한 문제만 푼 결과 화면에서도 다시 풀기가 듣는다', async () => {
    const q = qs[0];
    renderApp(`/quiz/run?src=question&id=${q.id}`);
    for (let round = 0; round < 2; round++) {
      await userEvent.click(choiceButtons()[(q.answer + 1) % 4]);
      await userEvent.click(screen.getByRole('button', { name: '확인' }));
      await userEvent.click(screen.getByRole('button', { name: '결과 보기' }));
      await userEvent.click(screen.getByRole('link', { name: '다시 풀기' }));
      expect(screen.getByText('1 / 1')).toBeInTheDocument();
    }
  });

  it('주소를 직접 고쳐 다른 문제로 가도 새로 시작한다', async () => {
    window.location.hash = `#/quiz/run?src=question&id=${qs[0].id}`;
    render(<HashRouter><App /></HashRouter>);
    await userEvent.click(choiceButtons()[qs[0].answer]);
    window.location.hash = `#/quiz/run?src=question&id=${qs[1].id}`;
    await waitFor(() => expect(choiceButtons().map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'false', 'false']));
    window.location.hash = '';
  });

  it('단계를 넘기면 도해에 전달되는 override 가 바뀐다', async () => {
    const q = qs.find((x) => x.steps.length > 1 && JSON.stringify(x.steps[0].highlight) !== JSON.stringify(x.steps[1].highlight))!;
    expect(q).toBeDefined();
    renderApp(`/quiz/run?src=question&id=${q.id}`);
    await userEvent.click(choiceButtons()[q.answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    const before = screen.getByTestId('visual').textContent;
    expect(before).toBe(JSON.stringify(q.steps[0].highlight ?? null));
    await userEvent.click(screen.getByRole('button', { name: '다음 단계' }));
    expect(screen.getByTestId('visual').textContent).toBe(JSON.stringify(q.steps[1].highlight ?? null));
  });

  it('확인 후 정답·오답 보기에 색 외의 문자 표시가 붙는다', async () => {
    const q = qs[0];
    renderApp(`/quiz/run?src=question&id=${q.id}`);
    await userEvent.click(choiceButtons()[(q.answer + 1) % 4]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(within(choiceButtons()[q.answer]).getByText('✓ 정답')).toBeInTheDocument();
    expect(within(choiceButtons()[(q.answer + 1) % 4]).getByText('✗ 오답')).toBeInTheDocument();
  });
});
