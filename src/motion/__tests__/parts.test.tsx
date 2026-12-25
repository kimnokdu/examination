import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Clock } from '../clock';
import { Flow } from '../Flow';
import { TimeBar } from '../TimeBar';
import { useEase } from '../useEase';
import { Vectors } from '../Vectors';
import { Waves, type Wave } from '../Waves';

const still = (matches: boolean) => vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }));

describe('시간 막대', () => {
  it('재생하고 멈추고, 옮기면 그 순간을 보여 준다', () => {
    const c = new Clock(10);
    render(<TimeBar clock={c} format={(q) => `${(q * 10).toFixed(0)}초`} />);
    fireEvent.click(screen.getByRole('button', { name: '재생' }));
    expect(c.playing).toBe(true);
    const bar = screen.getByRole('slider', { name: '시간' });
    fireEvent.pointerDown(bar);
    expect(c.playing).toBe(false);
    fireEvent.change(bar, { target: { value: '0.3' } });
    expect(c.t).toBeCloseTo(3);
    expect(bar).toHaveAttribute('aria-valuetext', '3초');
    fireEvent.change(bar, { target: { value: '1' } });
    expect(c.phase).toBeGreaterThan(0.99); // 다음 바퀴의 처음으로 넘어가지 않는다
  });
  it('빠르기는 1배, 0.5배, 0.25배를 돈다', () => {
    const c = new Clock(10);
    render(<TimeBar clock={c} format={String} />);
    const seen = [1, 2, 3].map(() => { fireEvent.click(screen.getByRole('button', { name: /^빠르기/ })); return c.speed; });
    expect(seen).toEqual([0.5, 0.25, 1]);
  });
});

describe('파형', () => {
  const waves: Wave[] = [
    { label: 'v', color: 'red', f: Math.sin, show: (v) => v.toFixed(2) },
    { label: 'i_a', color: 'blue', f: (w) => Math.sin(w - Math.PI / 2), dash: true },
    { label: '숨김', color: 'green', f: () => 0, off: true },
  ];
  it('이름과 지금 값, 지금 자리의 점', () => {
    const c = new Clock(4);
    c.t = 1; // 한 바퀴의 1/4 = 90°
    const { container } = render(<Waves clock={c} waves={waves} label="전압과 전류" />);
    expect(container.querySelector('.legend-row')).toHaveTextContent('v1.00ia');
    expect(container.querySelectorAll('circle')).toHaveLength(2);
    const cx = Number(container.querySelector('circle')!.getAttribute('cx'));
    expect(cx).toBeCloseTo(12 + (348 - 12) / 4);
    act(() => c.seek(0.75));
    expect(container.querySelector('output')).toHaveTextContent('-1.00');
  });
  it('범위를 벗어난 값의 점은 그림 끝에 둔다', () => {
    const c = new Clock(4);
    c.t = 1;
    const { container } = render(<Waves clock={c} waves={[{ label: 'v', color: 'red', f: () => 9 }]} height={100} label="큰 값" />);
    expect(Number(container.querySelector('circle')!.getAttribute('cy'))).toBe(8);
  });
});

describe('벡터와 흐름', () => {
  it('이어 붙인 벡터는 앞 벡터의 끝에서 시작한다', () => {
    const { container } = render(<svg><Vectors cx={100} cy={100} list={[{ label: 'E', color: 'red', len: 40, deg: 0 }, { label: 'IZ', color: 'blue', len: 30, deg: 90, from: 'E' }, { label: '0', color: 'gray', len: 0, deg: 0 }]} /></svg>);
    const lines = [...container.querySelectorAll('line')];
    expect(lines).toHaveLength(2); // 길이가 0 이면 그리지 않는다
    expect(['x1', 'y1'].map((k) => Number(lines[1].getAttribute(k)))).toEqual([140, 100]);
    expect([...container.querySelectorAll('text')].map((t) => t.textContent)).toEqual(['E', 'IZ']);
  });
  it('흐름은 간격만큼 갈 때마다 같은 모습으로 돌아온다', () => {
    const offset = (at: number) => { const { container } = render(<svg><Flow d="M0 0H100" at={at} gap={15} /></svg>); return Number(container.querySelector('path')!.getAttribute('stroke-dashoffset')); };
    expect(offset(5)).toBe(offset(20));
    expect(offset(-5)).toBe(5);
  });
});

describe('부드럽게 옮기기', () => {
  let frames: FrameRequestCallback[] = [];
  let time = 0;
  beforeEach(() => { frames = []; vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f)); });
  afterEach(() => { for (let i = 0; i < 40 && frames.length; i++) run(1); });
  const run = (n: number) => act(() => { for (let i = 0; i < n; i++) { time += 100; const now = frames; frames = []; for (const f of now) f(time); } });
  function Show({ to }: { to: number }) { const [v] = useEase([to], 0.5); return <output>{v.toFixed(2)}</output>; }

  it('처음 값은 그대로, 바뀐 값까지는 천천히 간다', () => {
    still(false);
    const { rerender } = render(<Show to={0} />);
    expect(screen.getByRole('status')).toHaveTextContent('0.00');
    rerender(<Show to={10} />);
    expect(screen.getByRole('status')).toHaveTextContent('0.00');
    run(3);
    const half = Number(screen.getByRole('status').textContent);
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(10);
    run(5);
    expect(screen.getByRole('status')).toHaveTextContent('10.00');
  });
  it('옮기는 중에 다시 바뀌면 보이던 자리에서 이어 간다', () => {
    still(false);
    const { rerender } = render(<Show to={0} />);
    rerender(<Show to={10} />);
    run(3);
    const half = Number(screen.getByRole('status').textContent);
    rerender(<Show to={0} />);
    run(2);
    expect(Number(screen.getByRole('status').textContent)).toBeLessThanOrEqual(half);
    run(6);
    expect(screen.getByRole('status')).toHaveTextContent('0.00');
  });
  it('동작 줄이기를 켠 기기에서는 곧바로 바뀐다', () => {
    still(true);
    const { rerender } = render(<Show to={0} />);
    rerender(<Show to={10} />);
    expect(screen.getByRole('status')).toHaveTextContent('10.00');
  });
});
