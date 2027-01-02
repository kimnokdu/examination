import { it, expect } from 'vitest';
import { duty, gapState, peakTime, poleState, strength, trv } from './interruption.math';

it('전류 영점과 첫 봉우리, 절연 파괴 전후', () => {
  expect(gapState(-1,true).gap).toBe(0);
  expect(gapState(-0.5,true).arc).toBe(true);
  expect(gapState(0,true).arc).toBe(false);
  expect(trv(0)).toBe(0);
  expect(trv(1)).toBe(2);
  for (let i=1;i<=200;i++) {
    const u=i/100;
    expect(strength(u,true)).toBeGreaterThan(trv(u));
    if (i<50) expect(strength(u,false)).toBeGreaterThan(trv(u));
  }
  expect(strength(0.5,false)).toBeCloseTo(trv(0.5));
  expect(gapState(0.5,false).arc).toBe(true);
  expect(gapState(1,false).voltage).toBe(0);
});
it('책무의 대기 시간과 한 번 재폐로한 결과', () => {
  expect(duty(true).total).toBe(180.3);
  expect(duty(false).total).toBe(360);
  for (const single of [true,false]) {
    for (const p of [0,1,2]) {
      expect(poleState(single,false,p,3)).toBe('연결');
      expect(poleState(single,true,p,3)).toBe('개방');
    }
  }
  expect(poleState(true,true,0,2)).toBe('고장전류');
});
it('1 mH와 100 nF, 정전용량 네 배이면 첫 봉우리까지 두 배', () => {
  expect(peakTime(100)).toBeCloseTo(Math.PI * Math.sqrt(1e-3*100e-9)*1e6);
  expect(peakTime(400)).toBeCloseTo(2*peakTime(100));
});
