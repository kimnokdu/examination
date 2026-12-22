import { describe, expect, it } from 'vitest';
import { canReloadNow, canUseServiceWorker } from './pwa';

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
