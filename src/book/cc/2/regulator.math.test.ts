import { expect, it } from 'vitest';
import { command, correction, errorAt, modes } from './regulator.math';

it('진상과 지상은 극값의 위상이 반대이고 양 끝 이득이 뒤바뀐다', () => {
  for (const lead of [true,false]) {
    expect(correction(0,lead).gain).toBe(lead ? 1 : 4);
    expect(correction(1e8,lead).gain).toBeCloseTo(lead ? 4 : 1);
    expect(correction(1,lead).gain).toBeCloseTo(2);
    expect(correction(1,lead).phase).toBeCloseTo(lead ? 36.87 : -36.87);
  }
});
it('오차의 기울기와 넓이를 비교하고 합성 출력의 범위를 확인한다', () => {
  const h = 1e-5;
  for (let t=0;t<=2*Math.PI;t+=0.01) {
    expect(command(t,'D')).toBeCloseTo((errorAt(t+h)-errorAt(t-h))/(2*h));
    expect((command(t+h,'I')-command(t-h,'I'))/h).toBeCloseTo(errorAt(t));
    for (const m of modes) {
      expect(command(t,m)).toBeGreaterThanOrEqual(-1);
      expect(command(t,m)).toBeLessThan(5);
    }
  }
  expect(command(2*Math.PI,'PID')).toBeCloseTo(Math.PI);
});
