/** 앱의 글자 크기. 화면의 글은 모두 rem 이라 맨 위 글자 크기만 바꾸면 함께 커지고 작아진다. */
export const TEXT_SIZES = [
  { scale: 0.9, label: '작게' },
  { scale: 1, label: '보통' },
  { scale: 1.15, label: '크게' },
  { scale: 1.3, label: '아주 크게' },
] as const;
export const NORMAL = 1;
/** 학습 기록과 따로 둔다: 크기는 기기마다 다르게 고르는 것이라 기록을 옮길 때 따라가지 않는다 */
export const TEXT_SIZE_KEY = 'jg-text-size-v1';

export function loadTextSize(storage: Storage | null): number {
  try {
    const at = TEXT_SIZES.findIndex((s) => String(s.scale) === storage?.getItem(TEXT_SIZE_KEY));
    return at < 0 ? NORMAL : at;
  } catch {
    return NORMAL;
  }
}

export function saveTextSize(storage: Storage | null, at: number): void {
  try { storage?.setItem(TEXT_SIZE_KEY, String(TEXT_SIZES[at].scale)); } catch { /* 저장하지 못해도 지금 화면에는 듣는다 */ }
}

/** 보통이면 아무것도 적지 않아 휴대폰이나 브라우저에서 정한 크기를 그대로 따른다 */
export function applyTextSize(at: number): void {
  document.documentElement.style.fontSize = at === NORMAL ? '' : `${Math.round(TEXT_SIZES[at].scale * 100)}%`;
}

/** 크기를 바꾸면 글이 다시 흐른다. 읽던 줄이 제자리에 남게 그만큼 화면을 민다. */
export function keepPlace(change: () => void): void {
  const main = document.querySelector('.app-main');
  const seen = window.scrollY > 0 && document.elementsFromPoint
    ? document.elementsFromPoint(main ? main.getBoundingClientRect().left + 40 : 40, window.innerHeight / 3).find((e) => e !== main && main?.contains(e))
    : undefined;
  const before = seen?.getBoundingClientRect().top;
  change();
  if (seen && before !== undefined) window.scrollBy(0, seen.getBoundingClientRect().top - before);
}
