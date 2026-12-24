import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { allQuestions, questionsByConcept } from '../../content';
import { renderApp } from '../../test/renderApp';
import { fakeWide } from '../../test/fakeWide';

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const choose = (i: number) => userEvent.click(document.querySelectorAll('.choice')[i]);
const grid = () => screen.getByText(/^문항 목록/).closest('details')!;

describe('두 쪽 화면', () => {
  it('모의고사 번호판을 펴 두고, 다른 문항으로 가도 펴 둔다', async () => {
    fakeWide(true);
    renderApp('/mock?n=1&seed=7');
    await press('시작');
    expect(grid()).toHaveAttribute('open');
    await press('다음');
    expect(grid()).toHaveAttribute('open');
  });

  it('시험을 보다가 접거나 펼쳐도 문항과 고른 답이 그대로다', async () => {
    const screenWidth = fakeWide(false);
    renderApp('/mock?n=1&seed=7');
    await press('시작');
    await press('다음');
    await choose(1);
    expect(grid()).not.toHaveAttribute('open');
    for (const wide of [true, false]) {
      screenWidth.set(wide);
      expect(grid().hasAttribute('open')).toBe(wide);
      expect(screen.getByText('2 / 5')).toBeInTheDocument();
      expect(document.querySelectorAll('.choice')[1]).toHaveAttribute('aria-pressed', 'true');
    }
  });

  it('확인하기 전에는 해설 자리에 안내를 두고, 확인하면 해설로 바꾼다', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    const hint = () => screen.queryByText(/여기에 그림 해설이 나와요/);
    expect(hint()).toHaveClass('pane-hint');
    await choose(0);
    await press('확인');
    expect(hint()).toBeNull();
    expect(screen.getByText('단계 1')).toBeInTheDocument();
    await press('다음 문제');
    expect(hint()).toBeInTheDocument();
  });

  it('다음 문제로 가면 문제 칸도 맨 위에서 시작한다', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    const pane = () => document.querySelector('.ask')!;
    await choose(0);
    pane().scrollTop = 40;
    await press('확인');
    expect(pane().scrollTop).toBe(40);
    await press('다음 문제');
    expect(pane().scrollTop).toBe(0);
  });
});

describe('화면 안으로 데려오기', () => {
  const into = vi.fn();
  /** 데려온 것들의 이름: 채점 결과 또는 '단계 n' */
  const moved = () => (into.mock.instances as unknown as HTMLElement[])
    .map((el) => (el.matches('.result-banner') ? '채점 결과' : el.querySelector('.step-no')!.textContent));
  const long = allQuestions.find((q) => q.steps.length >= 4)!;
  const start = async () => {
    renderApp('/quiz/run?src=question&id=' + long.id);
    await choose(long.answer);
    await press('확인');
  };

  beforeEach(() => { into.mockReset(); Element.prototype.scrollIntoView = into; });
  afterEach(() => { delete (Element.prototype as Partial<Element>).scrollIntoView; });

  it('확인하면 채점 결과를, 다음 단계를 누르면 새로 편 단계를 데려온다', async () => {
    await start();
    expect(moved()).toEqual(['채점 결과']);
    await press('다음 단계');
    await press('다음 단계');
    expect(moved()).toEqual(['채점 결과', '단계 2', '단계 3']);
    for (const [to] of into.mock.calls) expect(to).toEqual({ block: 'nearest' });
  });

  it('전체 보기는 새로 편 첫 단계를 데려온다', async () => {
    await start();
    into.mockReset();
    await press('전체 보기');
    expect(screen.getByText(`단계 ${long.steps.length}`)).toBeInTheDocument();
    expect(moved()).toEqual(['단계 2']);
  });

  it('접거나 펼치면 보던 단계를 데려온다', async () => {
    const screenWidth = fakeWide(false);
    await start();
    await press('다음 단계');
    into.mockReset();
    screenWidth.set(true);
    screenWidth.set(false);
    expect(moved()).toEqual(['단계 2', '단계 2']);
  });
});

describe('좁은 화면의 읽는 순서', () => {
  /** 문서에 나오는 순서. 넓은 화면에서 자리를 옮겨도 이 순서는 지킨다 */
  const inOrder = (...selectors: string[]) => {
    const all = selectors.map((s) => document.querySelector(s)!);
    all.reduce((a, b) => { expect(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy(); return b; });
  };

  it('문제 풀이: 문제, 채점 결과, 해설, 버튼', async () => {
    const q = questionsByConcept('em-gauss')[0];
    renderApp('/quiz/run?src=question&id=' + q.id);
    await choose(0);
    await press('확인');
    inOrder('.question', '.result-banner', '.solution', '.sticky-cta');
  });

  it('개념 카드: 요약, 공식, 그림, 표와 시험 포인트, 버튼', () => {
    renderApp('/concepts/cc-threephase');
    inOrder('.summary', '.formulas', '.concept-visual', 'h2', '.sticky-cta');
  });
});
