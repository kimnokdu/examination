const SOON = 500; // ms
const NEAR = 30; // px

/**
 * 한 자리를 빠르게 두 번 누르면 첫 누름만 받는다. 첫 누름으로 화면이 바뀌어 그 자리에 새 단추가 들어서면,
 * 둘째 누름이 그것까지 눌러 해설을 건너뛰거나 고르지 않은 답을 적기 때문이다. 같은 단추를 잇따라 누르는 것은 모두 받는다.
 * 시각은 손가락이 닿은 때(timeStamp)로 재서, 새 화면을 늦게 그리는 기기에서도 맞다.
 */
export function ignoreSecondPress(target: Window): void {
  let last: { at: number; x: number; y: number; on: Element } | undefined;
  target.addEventListener('click', (e) => {
    if (e.detail === 0) return; // 키보드로 누른 것
    const on = (e.target as Element).closest('button, a, summary');
    const { timeStamp: at, clientX: x, clientY: y } = e;
    const stray = !!last && !!on && on !== last.on && at - last.at < SOON && Math.hypot(x - last.x, y - last.y) < NEAR;
    if (stray) { e.preventDefault(); e.stopPropagation(); last = { at, x, y, on: last!.on }; }
    else last = on ? { at, x, y, on } : undefined;
  }, { capture: true });
}
