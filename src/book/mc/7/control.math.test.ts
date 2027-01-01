import { describe, expect, it } from 'vitest';
import { bend, CYCLE, field, LEN, plateShift, R, slotAt, slotCurrent, SLIP, syncSpeed, TAU } from './linear.math';
import { inertia, lengthOf, LOAD, moveTime, running, servoAngle, servoTorque, SM, BASE_TIME } from './servo.math';
import { excited, pull, rest, stepAngle, stepper, type Drive } from './stepper.math';

describe('스테핑모터', () => {
  it('스텝각은 360/(상수 × 잇수)', () => { expect(stepAngle('full')).toBe(30); expect(stepAngle('half')).toBe(15); });
  it('멈추는 자리는 힘이 0이고 밀어도 돌아오는 자리다', () => {
    for (const drive of ['full', 'half'] as Drive[]) for (const back of [false, true]) for (let k = 0; k < 24; k++) {
      const [on, a] = [excited(k, drive, back), rest(k, drive, back)];
      expect(pull(a, on)).toBeCloseTo(0);
      expect(pull(a + 3, on)).toBeLessThan(0);
      expect(pull(a - 3, on)).toBeGreaterThan(0);
      // 다음 상을 켜면 정한 쪽으로 힘을 받는다
      expect(Math.sign(pull(a, excited(k + 1, drive, back)))).toBe(back ? 1 : -1);
    }
  });
  it('스텝의 끝에는 멈춰 있고 이어진다', () => {
    for (const drive of ['full', 'half'] as Drive[]) for (let k = 1; k < 13; k++) {
      expect(stepper(k - 1e-6, drive, false).angle).toBeCloseTo(rest(k - 1, drive, false), 0);
      expect(stepper(k, drive, false).angle).toBeCloseTo(rest(k - 1, drive, false), 5);
    }
    expect(stepper(12, 'full', false).rest).toBe(-360);
  });
});
describe('서보모터', () => {
  it('D²L 이 같으면 관성은 지름의 제곱, 시간은 지름에 비례한다', () => {
    expect(inertia(1)).toBe(1);
    expect(0.6 ** 2 * lengthOf(0.6)).toBeCloseTo(1);
    expect(inertia(0.6)).toBeCloseTo(0.36);
    expect(moveTime(0.6) / moveTime(1)).toBeCloseTo(0.6);
    expect(servoAngle(BASE_TIME / 2, 1)).toBeCloseTo(90);
    expect(servoAngle(BASE_TIME, 1)).toBeCloseTo(180);
  });
  it('제어전압이 0이면 2차 저항이 작은 것은 계속 돌고 큰 것은 제동된다', () => {
    for (const n of [0.1, 0.5, 0.9]) { expect(servoTorque(n, 0, SM.low)).toBeGreaterThan(0); expect(servoTorque(n, 0, SM.high)).toBeLessThan(0); }
    expect(servoTorque(0, 0, SM.high)).toBeCloseTo(0);
    expect(running(0, SM.high)).toBe(0);
    expect(running(0, SM.low)).toBeGreaterThan(0.9);
    // 기동토크는 제어전압에 비례한다
    expect(servoTorque(0, 0.5, SM.high) / servoTorque(0, 1, SM.high)).toBeCloseTo(0.5);
    expect(servoTorque(running(1, SM.high), 1, SM.high)).toBeCloseTo(LOAD, 1);
  });
});
describe('리니어모터', () => {
  it('자속밀도의 기울기는 홈의 전류와 같은 모양이다(암페어의 법칙)', () => {
    for (const t of [0, 0.7, 2.3]) for (let i = 0; i < 12; i++) {
      const slope = ((field(slotAt(i) + 1e-5, t) - field(slotAt(i) - 1e-5, t)) / 2e-5) * (TAU / Math.PI);
      expect(slope).toBeCloseTo(slotCurrent(i, t), 4);
    }
  });
  it('자계는 한 주기에 2τ 만큼 가고 판은 슬립만큼 늦다', () => {
    expect(syncSpeed * CYCLE).toBeCloseTo(2 * TAU);
    expect(field(0.3 + syncSpeed * 0.9, 0.9)).toBeCloseTo(field(0.3, 0));
    expect(plateShift(1) / syncSpeed).toBeCloseTo(1 - SLIP);
  });
  it('둥글 때는 양 끝이 만나고 펴면 곧다', () => {
    const [a, b] = [bend(-LEN / 2, 0, 0), bend(LEN / 2, 0, 0)];
    expect(a.x).toBeCloseTo(b.x); expect(a.y).toBeCloseTo(2 * R); expect(b.y).toBeCloseTo(2 * R);
    expect(bend(1, 0.2, 1)).toEqual({ x: 1, y: 0.2, a: 0, shrink: 1 });
    expect(bend(1, 0.2, 0.9999999).x).toBeCloseTo(1, 4);
  });
});
