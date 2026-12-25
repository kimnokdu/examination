import { describe, expect, it } from 'vitest';
import { airGap, barCurrent, resultant, rotorAngle, SM, syncSpeed, torqueRatio, type Turning } from './rotating-field.math';

const TAU = Math.PI * 2;
const around = Array.from({ length: 12 }, (_, i) => (i * TAU) / 12);
const turning = (o: Partial<Turning> = {}): Turning => ({ poles: 2, seq: 1, slip: 0.05, ...o });

describe('회전자계', () => {
  it('세 상을 더하면 크기는 늘 1.5배이고 전류의 위상만큼 돈다', () => {
    for (const seq of [1, -1] as const) for (const wt of around) {
      const r = resultant(wt, seq);
      expect(r.x).toBeCloseTo(1.5 * Math.cos(seq * wt));
      expect(r.y).toBeCloseTo(1.5 * Math.sin(seq * wt));
    }
  });
  it('전류 한 주기에 봉우리는 자극 한 쌍만큼 간다', () => {
    for (const poles of [2, 4, 6]) expect(airGap(TAU / (poles / 2), TAU, turning({ poles }))).toBeCloseTo(1);
    expect(syncSpeed(60, 4)).toBe(1800);
  });
});

describe('회전자', () => {
  it('한 주기마다 슬립만큼 뒤처진다', () => {
    expect(rotorAngle(TAU, turning({ slip: 0.05 }))).toBeCloseTo(0.95 * TAU);
    expect(rotorAngle(TAU, turning({ slip: 0.05, poles: 4, seq: -1 }))).toBeCloseTo((-0.95 * TAU) / 2);
  });
  it('막대에 앉아서 보면 전류의 주파수는 슬립 배다', () => {
    const p = turning({ slip: 0.25, poles: 4 });
    const seen = (wt: number) => barCurrent(0.3 + rotorAngle(wt, p), wt, p);
    for (const wt of around) {
      expect(seen(wt + TAU / 0.25)).toBeCloseTo(seen(wt));
      expect(seen(wt + TAU / 0.25 / 2)).toBeCloseTo(-seen(wt));
    }
  });
  it('막대마다 전류에 자속밀도를 곱해 더하면 토크 곡선이 된다', () => {
    const torque = (slip: number, seq: 1 | -1) => around.reduce((sum, th) => sum + barCurrent(th, 0.7, turning({ slip, seq })) * airGap(th, 0.7, turning({ slip, seq })), 0) / around.length;
    for (const slip of [0.02, 0.1, SM, 0.5, 1]) {
      expect(4 * torque(slip, 1)).toBeCloseTo(torqueRatio(slip));
      expect(4 * torque(slip, -1)).toBeCloseTo(-torqueRatio(slip)); // 상회전을 바꾸면 거꾸로
    }
    expect(torqueRatio(SM)).toBeCloseTo(1);
    expect(torqueRatio(0)).toBe(0);
  });
});
