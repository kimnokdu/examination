import { describe, expect, it, vi } from 'vitest';
import { canReloadNow, canUseServiceWorker, updateHandlers } from './pwa';

describe('canUseServiceWorker', () => {
  it('Claude 아티팩트 안에서는 쓰지 않는다', () => {
    expect(canUseServiceWorker({ claude: {} }, { serviceWorker: {} })).toBe(false);
  });
  it('지원하지 않는 브라우저에서는 쓰지 않는다', () => {
    expect(canUseServiceWorker({}, {})).toBe(false);
  });
  it('그 밖의 브라우저에서는 쓴다', () => {
    expect(canUseServiceWorker({}, { serviceWorker: {} })).toBe(true);
  });
});

describe('canReloadNow', () => {
  it.each(['#/quiz/run', '#/quiz/run?src=subject&id=em', '#/mock', '#/mock?n=5&seed=7'])('%s: 푸는 중이라 미룬다', (h) => {
    expect(canReloadNow(h)).toBe(false);
  });
  it.each(['', '#/', '#/quiz', '#/review', '#/stats', '#/concepts/em-gauss'])('%s: 바로 적용한다', (h) => {
    expect(canReloadNow(h)).toBe(true);
  });
});

describe('updateHandlers', () => {
  const env = (hash: string) => ({ hash: () => hash, reload: vi.fn(), apply: vi.fn() });
  it.each(['#/mock?n=5', '#/quiz/run?src=subject&subject=em'])('%s: 푸는 중이면 적용도 새로고침도 하지 않는다', (h) => {
    const e = env(h);
    const handlers = updateHandlers(e);
    handlers.onNeedRefresh();
    handlers.onNeedReload();
    expect(e.apply).not.toHaveBeenCalled();
    expect(e.reload).not.toHaveBeenCalled();
  });
  it('그 밖의 화면: 대기 중이면 적용만', () => {
    const e = env('#/');
    updateHandlers(e).onNeedRefresh();
    expect(e.apply).toHaveBeenCalledTimes(1);
    expect(e.reload).not.toHaveBeenCalled();
  });
  it('그 밖의 화면: 다른 창이 적용했으면 새로고침만', () => {
    const e = env('#/');
    updateHandlers(e).onNeedReload();
    expect(e.reload).toHaveBeenCalledTimes(1);
    expect(e.apply).not.toHaveBeenCalled();
  });
});
