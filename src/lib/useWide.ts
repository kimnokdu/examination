import { useSyncExternalStore } from 'react';

/** 두 쪽으로 나눠 보여 주는 화면 폭(폴드를 펼친 화면, 태블릿, PC). theme.css 의 조건과 같아야 한다. */
export const WIDE = '(min-width: 640px)';

const query = () => window.matchMedia(WIDE);

function subscribe(onChange: () => void): () => void {
  const q = query();
  q.addEventListener('change', onChange);
  return () => q.removeEventListener('change', onChange);
}

/** 지금 화면이 두 쪽인가. 접거나 펼치면 다시 그린다. */
export const useWide = () => useSyncExternalStore(subscribe, () => query().matches);
