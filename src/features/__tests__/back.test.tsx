import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import App from '../../App';
import { allQuestions, questionsByConcept } from '../../content';
import { buildMockExam } from '../../lib/mockExam';
import { mulberry32 } from '../../lib/shuffle';
import { progressStore } from '../../store/progressStore';

let go: (delta: number) => void;
function History() {
  go = useNavigate();
  return null;
}
const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><History /><App /></MemoryRouter>);
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const follow = (name: string | RegExp) => userEvent.click(screen.getByRole('link', { name }));
const travel = (delta: number) => act(async () => { go(delta); });
const choices = () => within(screen.getByRole('group', { name: '보기' })).getAllByRole('button');
const scroll = vi.fn();

beforeEach(() => { vi.spyOn(window, 'scrollTo').mockImplementation(scroll); });
afterEach(() => { vi.restoreAllMocks(); scroll.mockReset(); });

describe('관련 개념을 보고 뒤로 돌아오기', () => {
  it('풀던 문제, 고른 답, 편 단계, 지금까지의 결과가 그대로다', async () => {
    const qs = questionsByConcept('em-gauss');
    open('/quiz/run?src=concept&id=em-gauss');
    await userEvent.click(choices()[qs[0].answer]);
    await press('확인');
    await press('다음 문제');
    await userEvent.click(choices()[(qs[1].answer + 1) % 4]);
    await press('확인');
    await press('다음 단계');

    await follow(/^관련 개념/);
    expect(screen.queryByRole('group', { name: '보기' })).toBeNull();
    await travel(-1);

    expect(screen.getByText(`2 / ${qs.length}`)).toBeInTheDocument();
    expect(screen.getByText(/^오답입니다/)).toBeInTheDocument();
    expect(choices()[(qs[1].answer + 1) % 4]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('단계 2')).toBeInTheDocument();
    expect(progressStore.getState().progress.records[qs[1].id].attempts).toBe(1);

    for (const q of qs.slice(2)) {
      await press('다음 문제');
      await userEvent.click(choices()[q.answer]);
      await press('확인');
    }
    await press('결과 보기');
    expect(screen.getByText(`${qs.length - 1} / ${qs.length} 정답`)).toBeInTheDocument();
  });

  it('섞어서 낸 문제도 같은 문제로 돌아온다', async () => {
    open('/quiz/run?src=subject&subject=em&n=5');
    const stem = () => document.querySelector('.question > p')!.textContent;
    const before = stem();
    await userEvent.click(choices()[0]);
    await press('확인');
    await follow(/^관련 개념/);
    vi.spyOn(Math, 'random').mockReturnValue(0.01);
    await travel(-1);
    expect(stem()).toBe(before);
  });

  it('같은 문제를 새로 열면 처음부터다', async () => {
    const q = questionsByConcept('em-gauss')[0];
    open('/quiz/run?src=question&id=' + q.id);
    await userEvent.click(choices()[(q.answer + 1) % 4]);
    await press('확인');
    await press('결과 보기');
    await follow('다시 풀기');
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '확인' })).toBeDisabled();
  });

  it('모의고사 결과와 펴 둔 해설이 그대로다', async () => {
    const exam = buildMockExam(allQuestions, 1, mulberry32(7));
    open('/mock?n=1&seed=7');
    await press('시작');
    await userEvent.click(choices()[exam[0].answer]);
    await press('제출');
    await press('제출하기');
    await press(/^2번/);
    await press('다음 단계');

    await userEvent.click(screen.getAllByRole('link', { name: /^관련 개념/ })[0]);
    expect(screen.queryByText('미니 모의고사 결과')).toBeNull();
    await travel(-1);

    expect(screen.getByRole('heading', { name: '미니 모의고사 결과' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^1번 ✓/ })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: /^2번 ✗/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('단계 2')).toBeInTheDocument();
    expect(progressStore.getState().progress.mockHistory).toHaveLength(1);

    await press(/^3번/);
    expect(screen.queryByText('단계 2')).toBeNull();
  });
});

describe('화면 위치', () => {
  it('새 화면은 맨 위에서 시작하고, 뒤로 가기는 브라우저에 맡긴다', async () => {
    open('/subjects/em');
    scroll.mockReset();
    await userEvent.click(screen.getAllByRole('link').find((a) => a.getAttribute('href')!.startsWith('/concepts/'))!);
    expect(scroll).toHaveBeenCalledWith(0, 0);
    scroll.mockReset();
    await travel(-1);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(scroll).not.toHaveBeenCalled();
  });

  it('채점하면 결과의 맨 위를 보여 준다', async () => {
    open('/mock?n=1&seed=7');
    await press('시작');
    await press('제출');
    scroll.mockReset();
    await press('제출하기');
    expect(scroll).toHaveBeenCalledWith(0, 0);
  });

  it('문제를 다 풀면 결과의 맨 위를 보여 준다', async () => {
    const q = questionsByConcept('em-gauss')[0];
    open('/quiz/run?src=question&id=' + q.id);
    await userEvent.click(choices()[q.answer]);
    await press('확인');
    scroll.mockReset();
    await press('결과 보기');
    expect(scroll).toHaveBeenCalledWith(0, 0);
  });

  it('제출 확인을 화면 안으로 데려온다. 시간이 흐르는 동안 되풀이하지 않는다', async () => {
    const into = vi.fn();
    Element.prototype.scrollIntoView = into;
    try {
      open('/mock?n=1&seed=7');
      await press('시작');
      await press('제출');
      expect(into).toHaveBeenCalledTimes(1);
      expect(into.mock.instances[0]).toBe(screen.getByRole('group', { name: '제출 확인' }));
      expect(into).toHaveBeenCalledWith({ block: 'nearest' });
      await userEvent.click(choices()[0]);
      expect(into).toHaveBeenCalledTimes(1);
    } finally {
      delete (Element.prototype as Partial<Element>).scrollIntoView;
    }
  });
});
