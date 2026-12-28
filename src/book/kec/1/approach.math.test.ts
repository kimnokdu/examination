import { describe, expect, it } from 'vitest';
import { approach, fallReach } from './approach.math';

describe('KEC 112 접근상태', () => {
  it('수평거리 3 m 미만이 제2차, 3 m 는 제1차다', () => {
    expect(approach(0, 12.4, 'above')).toBe('second');
    expect(approach(2.5, 12.4, 'beside')).toBe('second');
    expect(approach(3, 12.4, 'beside')).toBe('first');
  });
  it('지지물 높이에 해당하는 거리 안까지가 제1차다', () => {
    expect(approach(12, 12.4, 'above')).toBe('first');
    expect(approach(12.5, 12.4, 'above')).toBe('none');
  });
  it('전선이 아래쪽에 있으면 정의의 위쪽, 옆쪽이 아니다', () => {
    expect(approach(1, 12.4, 'below')).toBe('outside');
  });
  it('쓰러지는 꼭대기는 H 보다 멀리 가지 않는다', () => {
    expect(fallReach(10, 0)).toBe(10);
    expect(fallReach(10, 10)).toBe(0);
    expect(fallReach(10, 6)).toBe(8);
  });
});
