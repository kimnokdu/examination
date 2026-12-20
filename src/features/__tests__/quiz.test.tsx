import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { progressStore } from '../../store/progressStore';
import { questionsByConcept } from '../../content';

const qs = questionsByConcept('em-gauss');
const choiceButtons = () => within(screen.getByRole('group', { name: '보기' })).getAllByRole('button');

describe('문제 풀이', () => {
  it('선택 → 확인 → 정답 표시 → 단계별 해설', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    const q = qs[0];
    expect(screen.getByText(`1 / ${qs.length}`)).toBeInTheDocument();
    const check = screen.getByRole('button', { name: '확인' });
    expect(check).toBeDisabled();
    await userEvent.click(choiceButtons()[q.answer]);
    await userEvent.click(check);
    expect(screen.getByText('정답입니다')).toBeInTheDocument();
    expect(screen.getByText('단계 1')).toBeInTheDocument();
    if (q.steps.length > 1) {
      await userEvent.click(screen.getByRole('button', { name: '다음 단계' }));
      expect(screen.getByText('단계 2')).toBeInTheDocument();
    }
    expect(progressStore.getState().progress.records[q.id]).toMatchObject({ attempts: 1, correct: 1 });
  });

  it('오답이면 정답 번호를 알려주고 오답노트에 들어간다', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    const q = qs[0];
    const wrongIdx = (q.answer + 1) % 4;
    await userEvent.click(choiceButtons()[wrongIdx]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(screen.getByText(new RegExp(`오답입니다 · 정답 ${'①②③④'[q.answer]}`))).toBeInTheDocument();
    expect(progressStore.getState().progress.records[q.id].review?.stage).toBe(0);
  });

  it('확인을 두 번 눌러도 한 번만 기록', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    await userEvent.click(choiceButtons()[0]);
    const check = screen.getByRole('button', { name: '확인' });
    await userEvent.dblClick(check);
    expect(progressStore.getState().progress.records[qs[0].id].attempts).toBe(1);
  });

  it('마지막 문제 후 결과 요약', async () => {
    renderApp(`/quiz/run?src=question&id=${qs[0].id}`);
    await userEvent.click(choiceButtons()[qs[0].answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    await userEvent.click(screen.getByRole('button', { name: '결과 보기' }));
    expect(screen.getByText('1 / 1 정답')).toBeInTheDocument();
  });

  it('복습 세션 중 문제가 졸업해도 목록은 그대로', async () => {
    const [a, b] = qs;
    renderApp('/quiz/run?src=review', {
      records: {
        [a.id]: { attempts: 2, correct: 1, lastResult: 'correct', lastAt: 0, review: { stage: 1, dueAt: 0 } },
        [b.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: 1 } },
      },
    });
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    const firstStem = document.querySelector('.question > p')?.textContent;
    await userEvent.click(choiceButtons()[a.answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(progressStore.getState().progress.records[a.id].review).toBeUndefined();
    await userEvent.click(screen.getByRole('button', { name: '다음 문제' }));
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
    // 두 번째 문제는 첫 문제와 다른 본문이어야 한다(복습 대상 b)
    expect(document.querySelector('.question > p')?.textContent).not.toBe(firstStem);
  });

  it('풀 문제가 없으면 안내', () => {
    renderApp('/quiz/run?src=review');
    expect(screen.getByText('풀 문제가 없어요')).toBeInTheDocument();
  });

  it('문제 탭: 세 가지 모드 진입 링크', () => {
    renderApp('/quiz');
    expect(screen.getByRole('link', { name: /정전계/ })).toHaveAttribute('href', '/quiz/run?src=unit&subject=em&unit=%EC%A0%95%EC%A0%84%EA%B3%84');
    expect(screen.getByRole('link', { name: '전기자기학 랜덤 10문항' })).toHaveAttribute('href', '/quiz/run?src=subject&subject=em&n=10');
    expect(screen.getByRole('link', { name: /과목당 5문항/ })).toHaveAttribute('href', '/mock?n=5');
  });
});
