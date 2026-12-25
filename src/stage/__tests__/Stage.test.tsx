import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Stage } from '../Stage';
import type { SceneFactory } from '../types';

const resize = vi.fn();
const dispose = vi.fn();
const engine = vi.hoisted(() => ({ able: true, made: [] as { onFail?: () => void; onMoved?: (m: boolean) => void }[] }));
vi.mock('../engine', () => ({
  StageView: class {
    resize = resize;
    dispose = dispose;
    onFail?: () => void;
    constructor() { if (!engine.able) throw new Error('Error creating WebGL context.'); engine.made.push(this); }
    rebuild() {} setParams() {} setView() {} touch() {} reset() {}
  },
}));

const GONE = '3D 그림을 열지 못했어요. 아래 설명은 그대로 볼 수 있어요.';
const scene = async () => ({ default: (() => ({})) as unknown as SceneFactory<object> });
let measured: (() => void) | undefined;
let near: (on: boolean) => void;
let margin: IntersectionObserverInit | undefined;
beforeEach(() => {
  resize.mockReset(); dispose.mockReset();
  Object.assign(engine, { able: true, made: [] });
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private cb: (e: { isIntersecting: boolean }[]) => void, o?: IntersectionObserverInit) { if (o) { margin = o; near = (on) => act(() => cb([{ isIntersecting: on }])); } }
    observe() { this.cb([{ isIntersecting: true }]); }
    disconnect() {}
  });
  vi.stubGlobal('ResizeObserver', class {
    constructor(cb: () => void) { measured = cb; }
    observe() {} disconnect() {}
  });
});
afterEach(() => { vi.restoreAllMocks(); });

it('그림이 사라진 뒤에 늦게 온 크기 알림은 버린다', async () => {
  const { unmount } = render(<Stage scene={scene} params={{}} label="시험" />);
  await waitFor(() => expect(resize).toHaveBeenCalledTimes(1));
  measured!();
  expect(resize).toHaveBeenCalledTimes(2);
  unmount();
  expect(() => measured!()).not.toThrow();
  expect(resize).toHaveBeenCalledTimes(2);
});

it('3D를 그리지 못하는 기기에서는 안내를 보인다', async () => {
  engine.able = false;
  render(<Stage scene={scene} params={{}} label="시험" />);
  expect(await screen.findByText(GONE)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '다시 열기' })).toBeNull();
});

it('첫 장을 그리다 실패하거나 보던 중에 그리지 못하게 되면 치우고 안내를 보인다', async () => {
  resize.mockImplementationOnce(() => engine.made[0].onFail!());
  const { unmount } = render(<Stage scene={scene} params={{}} label="시험" />);
  expect(await screen.findByText(GONE)).toBeInTheDocument();
  expect(dispose).toHaveBeenCalledTimes(1);
  unmount();
  render(<Stage scene={scene} params={{}} label="시험" />);
  await screen.findByText('옆으로 끌면 돌아가요');
  act(() => engine.made[1].onFail!());
  expect(screen.getByText(GONE)).toBeInTheDocument();
  expect(dispose).toHaveBeenCalledTimes(2);
});

it('장면을 받지 못하면 그 자리에서 다시 받을 수 있다', async () => {
  const flaky = vi.fn(scene).mockRejectedValueOnce(new TypeError('Failed to fetch dynamically imported module'));
  render(<Stage scene={flaky} params={{}} label="시험" />);
  await userEvent.click(await screen.findByRole('button', { name: '다시 열기' }));
  expect(await screen.findByText('옆으로 끌면 돌아가요')).toBeInTheDocument();
  expect(screen.queryByText(/받지 못했어요/)).toBeNull();
  expect(flaky).toHaveBeenCalledTimes(2);
});

it('멀어져 치운 그림이 다시 오면 처음 자리다', async () => {
  render(<Stage scene={scene} params={{}} label="시험" />);
  await screen.findByText('옆으로 끌면 돌아가요');
  act(() => engine.made[0].onMoved!(true));
  expect(screen.getByRole('button', { name: '처음 자리' })).toBeInTheDocument();
  near(false); near(true);
  await waitFor(() => expect(engine.made).toHaveLength(2));
  expect(screen.queryByRole('button', { name: '처음 자리' })).toBeNull();
  expect(margin!.root).toBe(document); // 다른 출처의 iframe 안에서도 미리 만든다
});
