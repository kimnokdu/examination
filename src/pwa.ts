/** 서비스 워커를 쓸 수 있는 환경인지. Claude 아티팩트 안에서는 쓰지 않는다. */
export function canUseServiceWorker(win: object, nav: object): boolean {
  return !('claude' in win) && 'serviceWorker' in nav;
}

/** 새로고침해도 잃을 것이 없는지. 문제 풀이·모의고사 화면과 뒤로 가면 되살릴 화면(keeping)은 메모리에만 있다. */
export function canReloadNow(hash: string, keeping: boolean): boolean {
  return !keeping && !/^#\/(quiz\/run|mock)(?=[/?]|$)/.test(hash);
}

/** 홈 화면에 설치한 앱이면, 저장 공간이 모자랄 때도 학습 기록을 지우지 말아 달라고 브라우저에 부탁한다. */
export function keepRecords(win: Window): void {
  if (!win.matchMedia?.('(display-mode: standalone)').matches) return;
  win.navigator.storage?.persist?.().catch(() => {});
}

/** registerSW 에 넘길 처리. 새로고침하면 잃을 것이 있을 때는 적용도 새로고침도 미루고, 다음에 앱을 열 때 적용한다. */
export function updateHandlers(env: { hash(): string; keeping(): boolean; reload(): void; apply(): void }) {
  const safe = () => canReloadNow(env.hash(), env.keeping());
  return {
    // 새 버전을 받아 대기 중일 때
    onNeedRefresh: () => { if (safe()) env.apply(); },
    // 다른 창이 새 버전을 적용했을 때(처리하지 않으면 라이브러리가 무조건 새로고침한다)
    onNeedReload: () => { if (safe()) env.reload(); },
  };
}
