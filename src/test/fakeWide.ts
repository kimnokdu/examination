import { act } from '@testing-library/react';
import { vi } from 'vitest';
import { WIDE } from '../lib/useWide';

/** jsdom 의 창은 늘 1024px 라 두 쪽 화면이다. 폭을 흉내 내고, set 으로 접거나 펼친다. 시험이 끝나면 setup.ts 가 되돌린다. */
export function fakeWide(wide: boolean) {
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (media: string) => ({
    get matches() { return media === WIDE && wide; },
    addEventListener: (_: 'change', f: () => void) => { listeners.add(f); },
    removeEventListener: (_: 'change', f: () => void) => { listeners.delete(f); },
  }));
  return {
    listeners,
    set(next: boolean) {
      wide = next;
      act(() => listeners.forEach((f) => f()));
    },
  };
}
