import { describe, expect, it } from 'vitest';
import { GAP, LID, PISTON, PUFFER } from './quench.math';

describe('가스차단기의 압축 실린더', () => {
  it('닫힌 때부터 다 열린 때까지 고정 피스톤을 품고, 아래 뚜껑을 뚫지 않는다', () => {
    for (let i = 0; i <= 100; i++) {
      const travel = (GAP * i) / 100;
      expect(PUFFER.bottom - travel).toBeLessThanOrEqual(PISTON.y - PISTON.h / 2);
      expect(PUFFER.top - travel).toBeGreaterThan(PISTON.y + PISTON.h / 2);
      expect(PUFFER.bottom - travel).toBeGreaterThan(LID.y + LID.h / 2);
    }
  });
});
