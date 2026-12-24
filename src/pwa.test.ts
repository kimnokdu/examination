import { describe, expect, it, vi } from 'vitest';
import { canReloadNow, canUseServiceWorker, keepRecords, updateHandlers } from './pwa';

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
    expect(canReloadNow(h, false)).toBe(false);
  });
  it.each(['', '#/', '#/quiz', '#/review', '#/stats', '#/concepts/em-gauss'])('%s: 바로 적용한다', (h) => {
    expect(canReloadNow(h, false)).toBe(true);
  });
  it('뒤로 가면 되살릴 화면이 있으면 미룬다', () => {
    expect(canReloadNow('#/concepts/em-gauss', true)).toBe(false);
  });
});

describe('keepRecords', () => {
  const open = (installed: boolean, storage?: object) =>
    ({ matchMedia: () => ({ matches: installed }), navigator: { storage } }) as unknown as Window;
  it('홈 화면에 설치한 앱에서만 기록 보존을 부탁한다', () => {
    const persist = vi.fn(() => Promise.resolve(true));
    keepRecords(open(false, { persist }));
    expect(persist).not.toHaveBeenCalled();
    keepRecords(open(true, { persist }));
    expect(persist).toHaveBeenCalledTimes(1);
  });
  it('지원하지 않거나 거절해도 앱은 그대로 돈다', async () => {
    expect(() => keepRecords(open(true))).not.toThrow();
    keepRecords(open(true, { persist: () => Promise.reject(new TypeError('거절')) }));
    await Promise.resolve();
  });
});

describe('updateHandlers', () => {
  const env = (hash: string, keeping = false) => ({ hash: () => hash, keeping: () => keeping, reload: vi.fn(), apply: vi.fn() });
  it.each([
    ['#/mock?n=5', false],
    ['#/quiz/run?src=subject&subject=em', false],
    ['#/concepts/em-gauss', true],
  ])('%s(되살릴 화면 %s): 잃을 것이 있으면 적용도 새로고침도 하지 않는다', (h, keeping) => {
    const e = env(h, keeping);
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
