import { it, expect } from 'vitest';
import { reluctance } from './reluctance.math';

it('반 바퀴마다 같은 토크, 45도에서 최대', () => {
  for (let d = 0; d <= 90; d += 5) {
    const a = reluctance(1, d);
    expect(a.torque).toBeCloseTo(Math.sin(d * Math.PI / 90));
    expect(reluctance(5, d).torque).toBeCloseTo(a.torque);
    expect(reluctance(1, 90 - d).torque).toBeCloseTo(a.torque);
  }
  expect(reluctance(0, 45).torque).toBeCloseTo(1);
});
