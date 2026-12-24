import main from '../../main.tsx?raw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen } from '@testing-library/react';
import { questionsByConcept } from '../../content';
import { progressStore } from '../../store/progressStore';
import { renderApp } from '../../test/renderApp';
import { ignoreSecondPress } from '../secondPress';

/** 누른 때(ms)와 자리를 정해서 누른다. 눌린 것으로 치지 않았으면 false */
function press(el: Element, at: number, [x, y] = [100, 100], detail = 1): boolean {
  const e = new MouseEvent('click', { bubbles: true, cancelable: true, detail, clientX: x, clientY: y });
  Object.defineProperty(e, 'timeStamp', { value: at });
  let ok = false;
  act(() => { ok = el.dispatchEvent(e); });
  return ok;
}

// 창에 단 것을 시험마다 떼어 낸다
let off: () => void;
beforeEach(() => {
  const add = vi.spyOn(window, 'addEventListener');
  ignoreSecondPress(window);
  const [type, fn, how] = add.mock.lastCall!;
  add.mockRestore();
  off = () => window.removeEventListener(type, fn as EventListener, how);
});
afterEach(() => off());

describe('두 번 누르기', () => {
  const body = () => {
    document.body.innerHTML = '<p>글</p><button>가</button><button><b>나</b></button><a href="#x">다</a>';
    const [p, a, b, link] = document.body.children;
    const got: string[] = [];
    for (const el of [a, b, link]) el.addEventListener('click', () => got.push(el.textContent!));
    return { p, a, b, inner: b.firstElementChild!, link, got };
  };

  it('곧바로 같은 자리의 다른 단추에 떨어진 둘째, 셋째 누름은 버린다', () => {
    const { a, b, inner, link, got } = body();
    press(a, 1000);
    expect(press(inner, 1300, [110, 95])).toBe(false);
    expect(press(b, 1450)).toBe(false);
    expect(press(link, 1600)).toBe(false); // 링크는 옮겨 가지도 않는다
    press(b, 2200);
    expect(got).toEqual(['가', '나']);
  });
  it('0.5초가 지났거나 30px 넘게 떨어졌으면 받는다', () => {
    const { a, b, link, got } = body();
    press(a, 1000); press(b, 1500); press(link, 1600, [131, 100]);
    expect(got).toEqual(['가', '나', '다']);
  });
  it('쉬지 않고 두드려도 받아 준 누름에서 1초가 지나면 다시 받는다', () => {
    const { a, b, got } = body();
    press(a, 1000);
    for (const at of [1300, 1600, 1900]) expect(press(b, at)).toBe(false);
    expect(press(b, 2100)).toBe(true);
    expect(got).toEqual(['가', '나']);
  });
  it('같은 단추를 잇따라 누르면 모두 받는다', () => {
    const { b, inner, got } = body();
    press(b, 1000); press(inner, 1100); press(b, 1200);
    expect(got).toHaveLength(3);
  });
  it('단추를 살짝 비켜 누른 뒤 곧바로 다시 누른 것은 받는다', () => {
    const { p, a, b, got } = body();
    press(p, 1000); press(a, 1200); press(p, 1300); press(b, 1400);
    expect(got).toEqual(['가', '나']);
  });
  it('단추를 누른 뒤 곧바로 누른 글이나 입력칸은 버리지 않는다', () => {
    const { p, a } = body();
    const box = document.body.appendChild(document.createElement('input'));
    box.type = 'checkbox';
    press(a, 1000);
    expect(press(p, 1100)).toBe(true);
    press(a, 2000);
    expect(press(box, 2100)).toBe(true);
    expect(box.checked).toBe(true); // 버리면 체크가 풀린 채로 남는다
  });
  it('키보드로 누른 것은 막지 않는다', () => {
    const { a, b, got } = body();
    press(a, 1000, [0, 0], 0); press(b, 1100, [0, 0], 0);
    expect(got).toEqual(['가', '나']);
  });
  it('앱이 켜질 때 창에 단다', () => {
    expect(main).toMatch(/^ignoreSecondPress\(window\);/m);
  });
});

describe('두 번 누르기: 앱에서', () => {
  const button = (name: string | RegExp) => screen.getByRole('button', { name });
  const choice = (i: number) => document.querySelectorAll('.choice')[i];

  it('확인을 두 번 눌러도 해설을 건너뛰지 않는다', () => {
    const [q] = questionsByConcept('em-gauss');
    renderApp('/quiz/run?src=concept&id=em-gauss');
    press(choice(q.answer), 1000);
    press(button('확인'), 3000, [180, 650]);
    press(button('다음 문제'), 3250, [181, 652]);
    expect(screen.getByText('정답입니다')).toBeInTheDocument();
    press(button('다음 문제'), 9000, [180, 650]);
    expect(screen.queryByText('정답입니다')).toBeNull();
  });
  it('모의고사의 시작을 두 번 눌러도 1번 문제의 답이 골라지지 않는다', () => {
    renderApp('/mock?n=1&seed=7');
    press(button('시작'), 1000);
    press(choice(1), 1250);
    expect(document.querySelector('.choice[aria-pressed=true]')).toBeNull();
    press(choice(1), 3000);
    expect(choice(1)).toHaveAttribute('aria-pressed', 'true');
  });
  it('마지막 단계를 두 번 눌러도 북마크가 켜지지 않는다', () => {
    const [q] = questionsByConcept('em-gauss');
    renderApp(`/quiz/run?src=question&id=${q.id}`);
    press(choice(0), 1000);
    press(button('확인'), 2000, [180, 650]);
    for (let i = 1, at = 4000; i < q.steps.length; i++, at += 1000) press(button('다음 단계'), at, [60, 500]);
    press(button('☆ 북마크'), 4000 + (q.steps.length - 2) * 1000 + 200, [60, 500]);
    expect(progressStore.getState().progress.records[q.id].bookmarked).toBeFalsy();
  });
});
