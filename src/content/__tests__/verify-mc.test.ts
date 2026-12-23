import { describe, it, expect } from 'vitest';
import { expectExact } from './verifyHelpers';
import { getQuestion } from '../index';
import { questions } from '../mc';
import { inductionTorque, maxTorqueSlip } from '../../visuals/math/machine';
import { averageDc } from '../../visuals/math/rectifier';

describe('전기기기 검산', () => {
  it('mc-q01 E = pZφN/60a (중권 a=p)', () => {
    expect((4 * 500 * 0.01 * 1200) / (60 * 4)).toBe(100);
    expectExact('mc-q01', '100 V');
  });
  it('mc-q02 T = P/ω', () => {
    expect(10_000 / ((2 * Math.PI * 1000) / 60)).toBeCloseTo(95.5, 1);
    expectExact('mc-q02', '95.5 N·m');
  });
  it('mc-q03 직권 전동기 벨트 운전', () => {
    expectExact('mc-q03', '벨트가 벗겨지면 무부하가 되어 위험속도에 이른다');
  });
  it('mc-q04 Ns = 120f/p', () => {
    expect((120 * 60) / 4).toBe(1800);
    expectExact('mc-q04', '1,800 rpm');
  });
  it('mc-q05 단락비 = 100/%Zs', () => {
    expect(100 / 80).toBe(1.25);
    expectExact('mc-q05', '1.25');
  });
  it('mc-q06 단락비가 큰 기계의 특징 아님', () => {
    expectExact('mc-q06', '전압변동률이 크다');
  });
  it('mc-q07 a² r2', () => {
    expect(30 ** 2 * 0.02).toBeCloseTo(18, 9);
    expectExact('mc-q07', '18 Ω');
  });
  it('mc-q08 ε = p cosθ + q sinθ', () => {
    expect(2 * 0.8 + 3 * 0.6).toBeCloseTo(3.4, 9);
    expectExact('mc-q08', '3.4 %');
  });
  it('mc-q09 m = √(Pi/Pc)', () => {
    expect(Math.sqrt(500 / 2000)).toBe(0.5);
    expectExact('mc-q09', '1/2 부하');
  });
  it('mc-q10 V결선', () => {
    expect(Math.sqrt(3) * 100).toBeCloseTo(173.2, 1);
    expectExact('mc-q10', '173.2 kVA');
  });
  it('mc-q11 Δ-Y 위상차 30°로 병렬 불가', () => {
    expectExact('mc-q11', 'Δ-Δ와 Δ-Y');
  });
  it('mc-q12 슬립', () => {
    const ns = (120 * 60) / 4;
    expect((ns - 1710) / ns).toBeCloseTo(0.05, 12);
    expectExact('mc-q12', '5 %');
  });
  it('mc-q13 Po = (1−s)P2', () => {
    expect((1 - 0.04) * 10).toBeCloseTo(9.6, 12);
    expectExact('mc-q13', '9.6 kW');
  });
  it('mc-q14 비례추이', () => {
    const sm2 = maxTorqueSlip(3 * 0.2);
    expect(sm2).toBeCloseTo(0.6, 12);
    expect(sm2 / maxTorqueSlip(0.2)).toBeCloseTo(3, 12);
    expect(inductionTorque(sm2, 3 * 0.2)).toBeCloseTo(inductionTorque(0.2, 0.2), 12);
    expectExact('mc-q14', '0.6, 최대토크는 변하지 않는다');
  });
  it('mc-q15 0.9E', () => {
    expect(averageDc('full', 100)).toBeCloseTo(90, 9);
    expect(0.9 * 100).toBe(90);
    expectExact('mc-q15', '90 V');
  });
  it('mc-q16 1.35E cosα (선간전압 기준)', () => {
    expect(1.35 * 200 * Math.cos(Math.PI / 3)).toBeCloseTo(135, 9);
    expect(averageDc('threeFull', 200, 60)).toBeCloseTo(135, 9);
    expectExact('mc-q16', '135 V');
  });
  it('mc-q17 인버터', () => {
    expectExact('mc-q17', '인버터');
  });

  it('도해: 문제가 정한 값은 visual.props 에 있다', () => {
    expect(getQuestion('mc-q05')!.visual).toEqual({ type: 'saturationCurve', props: { ks: 1.25 } });
    expect(getQuestion('mc-q08')!.visual).toEqual({ type: 'voltageRegulation', props: { p: 2, q: 3, pf: 0.8 } });
    expect(getQuestion('mc-q09')!.visual).toEqual({ type: 'maxEfficiency', props: { iron: 500, copper: 2000, m: 0.5 } });
    expect(getQuestion('mc-q11')!.visual).toEqual({ type: 'parallelBank', props: { a: 'Δ-Δ', b: 'Δ-Y' } });
    expect(getQuestion('mc-q12')!.visual).toMatchObject({ props: { slip: 0.05 } });
    expect(getQuestion('mc-q14')!.visual).toMatchObject({ props: { r2: 0.2 } });
    expect(getQuestion('mc-q15')!.visual).toMatchObject({ props: { rectifier: 'full', alphaDeg: 0 } });
    expect(getQuestion('mc-q01')!.visual).toMatchObject({ props: { p: 4, Z: 500, phi: 0.01, N: 1200 } });
    expect(getQuestion('mc-q10')!.visual).toMatchObject({ props: { p1: 100 } });
    expect(getQuestion('mc-q13')!.visual).toMatchObject({ props: { p2: 10, s: 0.04 } });
    expect(getQuestion('mc-q16')!.visual).toMatchObject({ props: { rectifier: 'threeFull', alphaDeg: 60, E: 200 } });
  });
  it('정답 위치가 한쪽으로 몰리지 않는다', () => {
    const cnt = [0, 0, 0, 0];
    questions.forEach((q) => cnt[q.answer]++);
    expect(Math.max(...cnt)).toBeLessThanOrEqual(5);
    const seq = questions.map((q) => q.answer);
    expect(seq.join('')).not.toBe('10231023102310231'.slice(0, seq.length));
  });
});
