import { describe, expect, it } from 'vitest';
import { NORMAL, ORDER, after, safe, state } from './bypass.math';

describe('바이패스가 있는 차단기', () => {
  it('모든 조작이 아크 없이 되고 부하는 내내 전기를 받는다', () => {
    ORDER.forEach((_, i) => expect(safe(i + 1)).toBe(true));
    for (let k = 0; k <= ORDER.length; k++) expect(state(after(k)).fed).toBe(true);
  });
  it('네 번 조작하면 차단기 양쪽이 죽고, 끝까지 하면 처음으로 돌아온다', () => {
    expect(state(after(4))).toMatchObject({ main: false, bypass: true, live: { A: false, B: false, L: true } });
    expect(after(ORDER.length)).toEqual(NORMAL);
  });
});
