/** 서비스 워커를 쓸 수 있는 환경인지. Claude 아티팩트 안에서는 쓰지 않는다. */
export function canUseServiceWorker(win: object, nav: object): boolean {
  return !('claude' in win) && 'serviceWorker' in nav;
}

/** 새로고침해도 잃을 것이 없는 화면인지. 문제 풀이·모의고사는 진행 상태가 화면에만 있다. */
export function canReloadNow(hash: string): boolean {
  return !/^#\/(quiz\/run|mock)(?=[/?]|$)/.test(hash);
}
