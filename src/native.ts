import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

/** 안드로이드 앱의 뒤로 가기: 앱 안의 이전 화면으로 가고, 더 없으면 앱을 닫는다. */
export function setupNativeBack(): void {
  if (!Capacitor.isNativePlatform()) return;
  void App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) window.history.back();
    else void App.exitApp();
  });
}
