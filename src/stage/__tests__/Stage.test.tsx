import { render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Stage } from '../Stage';
import type { SceneFactory } from '../types';

const resize = vi.fn();
vi.mock('../engine', () => ({
  StageView: class {
    resize = resize;
    rebuild() {} dispose() {} setParams() {} setView() {} touch() {}
  },
}));

let measured: (() => void) | undefined;
beforeEach(() => {
  resize.mockClear();
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private cb: (e: { isIntersecting: boolean }[]) => void) {}
    observe() { this.cb([{ isIntersecting: true }]); }
    disconnect() {}
  });
  vi.stubGlobal('ResizeObserver', class {
    constructor(cb: () => void) { measured = cb; }
    observe() {} disconnect() {}
  });
});
afterEach(() => vi.unstubAllGlobals());

it('그림이 사라진 뒤에 늦게 온 크기 알림은 버린다', async () => {
  const scene = async () => ({ default: (() => ({})) as unknown as SceneFactory<object> });
  const { unmount } = render(<Stage scene={scene} params={{}} label="시험" />);
  await waitFor(() => expect(resize).toHaveBeenCalledTimes(1));
  measured!();
  expect(resize).toHaveBeenCalledTimes(2);
  unmount();
  expect(() => measured!()).not.toThrow();
  expect(resize).toHaveBeenCalledTimes(2);
});
