import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Guide, useGuide, useGuided } from '../Guide';

const STEPS = [{ title: '하나', text: '첫 장면' }, { title: '둘', text: '둘째 장면' }, { title: '셋', text: '셋째 장면' }];
function Show() { const [at, go] = useGuide(STEPS.length); return <Guide steps={STEPS} at={at} onGo={go} />; }
const TURN = [{ title: '하나', text: '첫 장면', p: { r: 1, color: '노랑', on: { a: true, b: false } } }, { title: '둘', text: '둘째 장면', p: { r: 2, color: '파랑', on: { a: true, b: true } } }];
function Turn() {
  const { p, change, guide } = useGuided(TURN);
  return <><output data-testid="r">{p.r} {p.color}</output>{[2, 9].map((r) => <button key={r} type="button" onClick={() => change({ r })}>반지름 {r}</button>)}<button type="button" onClick={() => change({ on: { a: true, b: true } })}>모두 켜기</button><button type="button" onClick={() => { change({ r: 7 }); change({ color: '초록' }); }}>둘 다</button><Guide {...guide} /></>;
}
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const at = () => screen.getByText(/^\d\/3$/).textContent;
const wait = (s: number) => act(() => { vi.advanceTimersByTime(s * 1000); });

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe('그림의 안내', () => {
  it('앞뒤로 넘기고, 끝에서는 더 넘어가지 않는다', () => {
    render(<Show />);
    expect(screen.getByRole('button', { name: '앞 장면' })).toBeDisabled();
    press('다음 장면'); press('다음 장면');
    expect(at()).toBe('3/3');
    expect(screen.getByRole('button', { name: '다음 장면' })).toBeDisabled();
    press('앞 장면');
    expect(at()).toBe('2/3');
  });
  it('이어 보기를 누르면 저절로 넘어가고, 마지막 장면에서 멈춘다', () => {
    render(<Show />);
    press('이어 보기');
    wait(5.1);
    expect(at()).toBe('2/3');
    wait(5.1);
    expect(at()).toBe('3/3');
    wait(5.1);
    expect(screen.getByRole('button', { name: '처음부터 이어 보기' })).toHaveAttribute('aria-pressed', 'false');
    press('처음부터 이어 보기');
    expect(at()).toBe('1/3');
  });
  it('값을 직접 바꾸면 장면의 글 대신 되돌리는 단추가 나오고, 되돌리거나 장면을 넘기면 정해 둔 값으로 돌아온다', () => {
    render(<Turn />);
    const value = () => screen.getByTestId('r').textContent;
    press('반지름 9');
    expect(value()).toBe('9 노랑');
    expect(screen.queryByText('첫 장면')).toBeNull();
    expect(screen.queryByText('하나')).toBeNull();
    press('이 장면으로 되돌리기');
    expect(value()).toBe('1 노랑');
    expect(screen.getByText('첫 장면')).toBeInTheDocument();
    press('반지름 9'); press('다음 장면');
    expect(value()).toBe('2 파랑');
    expect(screen.getByText('둘째 장면')).toBeInTheDocument();
    // 장면의 값과 같은 값으로 바꾼 것은 바꾼 것이 아니다
    press('둘 다');
    expect(value()).toBe('7 초록'); // 한 번에 두 번 바꿔도 앞의 것이 남는다
    press('이 장면으로 되돌리기');
    press('반지름 2'); press('모두 켜기');
    expect(screen.getByText('둘째 장면')).toBeInTheDocument();
  });
  it('이어 보는 동안 값을 직접 바꾸면 저절로 넘어가지 않는다', () => {
    render(<Turn />);
    press('이어 보기'); press('반지름 9');
    wait(30);
    expect(screen.getByText('1/2')).toBeInTheDocument();
    press('이 장면으로 되돌리기');
    wait(30);
    expect(screen.getByText('1/2')).toBeInTheDocument();
  });
  it('직접 넘기면 이어 보기가 멈춘다', () => {
    render(<Show />);
    press('이어 보기');
    press('다음 장면');
    wait(20);
    expect(at()).toBe('2/3');
  });
});
