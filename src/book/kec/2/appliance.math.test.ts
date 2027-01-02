import { describe, expect, it } from 'vitest';
import { poolGuard, SWITCH, switchClass } from './appliance.math';

describe('전기기기와 예비전원', () => {
  it('수중조명등: 30 V 를 초과해야 누전차단기', () => {
    expect([12, 30].map(poolGuard)).toEqual(['shield', 'shield']);
    expect([31, 150].map(poolGuard)).toEqual(['rcd', 'rcd']);
  });
  it('절환시간의 갈래는 이내를 포함한다', () => {
    expect([0, 0.15, 0.3, 0.5, 5, 15, 16].map((s) => SWITCH[switchClass(s)].name))
      .toEqual(['무순단', '순단', '단시간 차단', '단시간 차단', '보통 차단', '중간 차단', '장시간 차단']);
  });
});
