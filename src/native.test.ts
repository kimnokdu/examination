import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BackButtonListenerEvent } from '@capacitor/app';

const h = vi.hoisted(() => ({ isNative: vi.fn(), addListener: vi.fn(), exitApp: vi.fn() }));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: h.isNative } }));
vi.mock('@capacitor/app', () => ({ App: { addListener: h.addListener, exitApp: h.exitApp } }));

import { setupNativeBack } from './native';

/** 등록된 뒤로 가기 처리를 부른다. */
const pressBack = (event: BackButtonListenerEvent) => {
  expect(h.addListener).toHaveBeenCalledWith('backButton', expect.any(Function));
  (h.addListener.mock.calls[0][1] as (e: BackButtonListenerEvent) => void)(event);
};

describe('안드로이드 뒤로 가기', () => {
  beforeEach(() => vi.resetAllMocks());

  it('웹에서는 아무것도 등록하지 않는다', () => {
    h.isNative.mockReturnValue(false);
    setupNativeBack();
    expect(h.addListener).not.toHaveBeenCalled();
  });

  it('이전 화면이 있으면 그 화면으로 간다', () => {
    h.isNative.mockReturnValue(true);
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    setupNativeBack();
    pressBack({ canGoBack: true });
    expect(back).toHaveBeenCalledOnce();
    expect(h.exitApp).not.toHaveBeenCalled();
  });

  it('첫 화면이면 앱을 닫는다', () => {
    h.isNative.mockReturnValue(true);
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    setupNativeBack();
    pressBack({ canGoBack: false });
    expect(h.exitApp).toHaveBeenCalledOnce();
    expect(back).not.toHaveBeenCalled();
  });
});
