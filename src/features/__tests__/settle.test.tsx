import css from '../../theme.css?raw';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const choose = (i: number) => userEvent.click(document.querySelectorAll('.choice')[i]);
const settled = (name: string) => screen.getByRole('button', { name }).closest('.settle');

describe('두 번 누르기: 새로 나타난 단추는 잠깐 누름을 받지 않는다', () => {
  it('문제 풀이의 아래 단추 자리와 결과 화면', async () => {
    renderApp('/quiz/run?src=question&id=em-q02');
    expect(settled('확인')).toHaveClass('sticky-cta');
    await choose(0);
    await press('확인');
    expect(settled('결과 보기')).toHaveClass('sticky-cta');
    await press('결과 보기');
    expect(document.querySelector('section.page')).toHaveClass('settle');
  });

  it('모의고사 결과 화면', async () => {
    renderApp('/mock?n=1&seed=7');
    await press('시작');
    await press('제출');
    await press('제출하기');
    expect(document.querySelector('section.result')).toHaveClass('settle');
  });

  it('theme.css 가 그 안의 단추를 0.5초 막는다. 동작 줄이기의 animation: none 보다 세다', () => {
    expect(css).toContain('@keyframes settle { from, to { pointer-events: none; } }');
    expect(css).toContain('.settle .btn { animation: settle .5s !important; }');
  });
});
