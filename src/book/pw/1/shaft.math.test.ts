import { expect, it } from 'vitest';
import { angle, balance, bladeRows, pressure, supply } from './shaft.math';

it('180배 늦춘 2극과 4극은 6초에 두 바퀴와 한 바퀴를 돈다', () => {
  expect(angle(6, 2)).toBeCloseTo(4 * Math.PI);
  expect(angle(6, 4)).toBeCloseTo(2 * Math.PI);
  for (const row of bladeRows) {
    expect(row.angles[17] + Math.PI / 9).toBeCloseTo(2 * Math.PI);
    expect(row.radius).toBeGreaterThan(0.25);
  }
});
it('충동단의 동익은 등압이고 반동단은 팽창한다', () => {
  expect(pressure(false)[1]).toBe(pressure(false)[2]);
  expect(pressure(true)[1]).toBeGreaterThan(pressure(true)[2]);
});
it('기동 전원과 운전 전원을 구별하고 열수지를 닫는다', () => {
  expect(supply(false)).toBe('기동변압기');
  expect(supply(true)).toBe('소내변압기');
  for (let i = 0; i <= 100; i += 10) {
    const [gas, steam, waste] = balance(i);
    expect(gas + steam + waste).toBeCloseTo(100);
    expect(steam).toBeCloseTo(0.18 * i);
  }
});
