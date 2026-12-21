import { describe, it, expect } from 'vitest';
import { expectAnswer } from './verifyHelpers';

const k = 9e9;

describe('전기자기학 검산', () => {
  it('em-q01 쿨롱 힘', () => {
    expect((k * 2e-6 * 8e-6) / 3 ** 2).toBeCloseTo(0.016, 9);
    expectAnswer('em-q01', '0.016 N');
  });
  it('em-q02 선전하 전계 λ/(2πε0 r) = 2kλ/r', () => {
    expect((2 * k * 2e-8) / 1).toBeCloseTo(360, 9);
    expect(expectAnswer('em-q02', '360').choices[2]).toBe('360 V/m');
  });
  it('em-q04 C ∝ S/d', () => {
    expect(0.5 / 2).toBe(0.25);
    expectAnswer('em-q04', '1/4');
  });
  it('em-q05 정전에너지', () => {
    expect(0.5 * 2e-6 * 100 ** 2).toBeCloseTo(0.01, 12);
    expectAnswer('em-q05', '0.01 J');
  });
  it('em-q06 영상력 Q²/(16πε0 d²) = kQ²/(4d²)', () => {
    expect((k * 1e-12) / (4 * 1)).toBeCloseTo(2.25e-3, 12);
    const q = expectAnswer('em-q06', '2.25');
    expect(q.choices[q.answer]).toContain('흡인력');
    expect(q.choices.filter((c) => c.includes('2.25') && c.includes('흡인력'))).toHaveLength(1);
  });
  it('em-q07 굴절각', () => {
    const t2 = Math.atan(Math.tan(Math.PI / 6) * (6 / 2)) * 180 / Math.PI;
    expect(t2).toBeCloseTo(60, 9);
    expectAnswer('em-q07', '60°');
  });
  it('em-q08 직선전류 자계', () => {
    expect(10 / (2 * Math.PI * 0.5)).toBeCloseTo(3.18, 2);
    expectAnswer('em-q08', '3.18');
  });
  it('em-q09 원형코일 중심', () => {
    expect((10 * 2) / (2 * 0.1)).toBeCloseTo(100, 9);
    expectAnswer('em-q09', '100 AT/m');
  });
  it('em-q10 평행도선 힘', () => {
    expect(((2 * 10 * 10) / 1) * 1e-7).toBeCloseTo(2e-5, 15);
    const q = expectAnswer('em-q10', '흡인력');
    expect(q.choices.filter((c) => c.includes('2\\times10^{-5}') && c.includes('흡인력'))).toHaveLength(1);
    expect(q.choices[q.answer]).toContain('2\\times10^{-5}');
  });
  it('em-q11 가동접속', () => {
    expect(4 + 9 + 2 * 0.5 * Math.sqrt(4 * 9)).toBe(19);
    expectAnswer('em-q11', '19 mH');
  });
  it('em-q12 e = Blv', () => {
    expect(0.5 * 0.4 * 10).toBeCloseTo(2, 12);
    expect(expectAnswer('em-q12', '2 V').choices[3]).toBe('2 V');
  });
  it('em-q13 δ ∝ 1/√f', () => {
    expect(1 / Math.sqrt(4)).toBe(0.5);
    expectAnswer('em-q13', '1/2');
  });
  it('em-q14 속도·임피던스', () => {
    expect(3e8 / Math.sqrt(4)).toBe(1.5e8);
    expect(120 / Math.sqrt(4)).toBe(60);
    expectAnswer('em-q14', '60\\pi');
  });
});
