import { describe, expect, it } from 'vitest';
import { linkCheck } from './link.math';

describe('이웃 연결 인입선', () => {
  it('100 m 를 넘지 않고, 폭 5 m 이하의 길을 건너고, 옥내를 지나지 않아야 한다', () => {
    expect(linkCheck(100, 5, false).ok).toBe(true);
    expect(linkCheck(101, 5, false)).toMatchObject({ distance: false, ok: false });
    expect(linkCheck(80, 6, false)).toMatchObject({ road: false, ok: false });
    expect(linkCheck(80, 4, true)).toMatchObject({ indoor: false, ok: false });
  });
});
