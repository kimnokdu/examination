import { describe, it, expect } from 'vitest';
import { expectExact } from './verifyHelpers';
import { getQuestion } from '../index';
import { questions, concepts } from '../cc';
import { overshoot, gainMarginDb, phaseCrossover, bodeType1, firstOrderStep } from '../../visuals/math/control';

const deg = (x: number) => (x * Math.PI) / 180;

/** 다항식(내림차순 계수)의 근을 Durand-Kerner 법으로 구한다 */
function roots(coef: number[]): { re: number; im: number }[] {
  const n = coef.length - 1;
  const a = coef.map((c) => c / coef[0]);
  const z = Array.from({ length: n }, (_, k) => ({ re: 0.4 * Math.cos(0.9 + k * 2.1) * 3, im: 0.4 * Math.sin(0.9 + k * 2.1) * 3 }));
  const mul = (p: { re: number; im: number }, q: { re: number; im: number }) => ({ re: p.re * q.re - p.im * q.im, im: p.re * q.im + p.im * q.re });
  const sub = (p: { re: number; im: number }, q: { re: number; im: number }) => ({ re: p.re - q.re, im: p.im - q.im });
  const div = (p: { re: number; im: number }, q: { re: number; im: number }) => {
    const d = q.re * q.re + q.im * q.im;
    return { re: (p.re * q.re + p.im * q.im) / d, im: (p.im * q.re - p.re * q.im) / d };
  };
  for (let it = 0; it < 500; it++) {
    for (let i = 0; i < n; i++) {
      let v = { re: 0, im: 0 };
      for (const c of a) { const m = mul(v, z[i]); v = { re: m.re + c, im: m.im }; }
      let den = { re: 1, im: 0 };
      for (let j = 0; j < n; j++) if (j !== i) den = mul(den, sub(z[i], z[j]));
      z[i] = sub(z[i], div(v, den));
    }
  }
  return z;
}

/** 3차 s³+a2 s²+a1 s+a0 의 루스 1열 */
const routh3 = (a2: number, a1: number, a0: number) => [1, a2, (a2 * a1 - a0) / a2, a0];
const signChanges = (col: number[]) => col.slice(1).filter((v, i) => Math.sign(v) !== Math.sign(col[i])).length;

describe('회로이론·제어공학 검산', () => {
  it('cc-q01 P = VI cosθ (θ = 30° − (−30°) = 60°)', () => {
    const theta = deg(30) - deg(-30);
    expect(100 * 10 * Math.cos(theta)).toBeCloseTo(500, 9);
    expect(100 * 10 * Math.sin(theta)).toBeCloseTo(866.03, 2);
    expect(100 * 10 * Math.SQRT1_2).toBeCloseTo(707.1, 1); // 707: cosθ 자리에 1/√2
    expectExact('cc-q01', '500 W');
  });
  it('cc-q02 P = I²R', () => {
    const I = 100 / Math.hypot(6, 8);
    expect(I * I * 6).toBeCloseTo(600, 9);
    expect(I * I * 8).toBeCloseTo(800, 9);
    expect(100 * I).toBeCloseTo(1000, 9);
    expect(600 * (8 / 10)).toBeCloseTo(480, 9); // 480: P 에 sinθ 를 곱한 값
    expectExact('cc-q02', '600 W');
  });
  it('cc-q03 최대전력 전달 = 켤레복소', () => {
    const R = 3, X = 4;
    const power = (rl: number, xl: number) => { const i2 = 1 / ((R + rl) ** 2 + (X + xl) ** 2); return i2 * rl; };
    const best = power(R, -X);
    for (const [rl, xl] of [[R, X], [R, 0], [Math.hypot(R, X), 0], [R + 1, -X], [R, -X + 1]]) expect(best).toBeGreaterThan(power(rl, xl));
    expect(best).toBeCloseTo(1 / (4 * R), 12);
    expectExact('cc-q03', '$R-jX$');
  });
  it('cc-q04 f0', () => {
    expect(1 / (2 * Math.PI * Math.sqrt(10e-3 * 1e-6))).toBeCloseTo(1591.5, 1);
    expect(1 / Math.sqrt(10e-3 * 1e-6)).toBeCloseTo(1e4, 6);
    expect(1 / (2 * Math.PI * Math.sqrt(10e-3 * 100e-6))).toBeCloseTo(159.2, 1); // C 를 100 μF 로 본 값
    expect(1 / (2 * Math.PI * Math.sqrt(10e-3 * 0.01e-6))).toBeCloseTo(15915, 0); // C 를 0.01 μF 로 본 값
    expectExact('cc-q04', '1.59 kHz');
  });
  it('cc-q05 Q = (1/R)√(L/C)', () => {
    const w0 = 1 / Math.sqrt(10e-3 * 1e-6);
    expect((1 / 10) * Math.sqrt(10e-3 / 1e-6)).toBeCloseTo(10, 9);
    expect((w0 * 10e-3) / 10).toBeCloseTo(10, 9);
    expect(10 * Math.sqrt(1e-6 / 10e-3)).toBeCloseTo(0.1, 12);
    expectExact('cc-q05', '10');
  });
  it('cc-q06 3상 Y 전력', () => {
    const Vp = 200 / Math.sqrt(3);
    const I = Vp / Math.hypot(6, 8);
    expect(3 * I * I * 6).toBeCloseTo(2400, 9);
    expect(Math.sqrt(3) * 200 * I).toBeCloseTo(4000, 9);
    expect(Math.sqrt(3) * I * I * 6).toBeCloseTo(1385.6, 1);
    const Id = 200 / 10;
    expect(3 * Id * Id * 6).toBeCloseTo(7200, 9);
    expectExact('cc-q06', '2,400 W');
  });
  it('cc-q07 Q = √3(W1−W2)', () => {
    expect(Math.sqrt(3) * (500 - 300)).toBeCloseTo(346.4, 1);
    expect(500 + 300).toBe(800);
    expectExact('cc-q07', '346 var');
  });
  it('cc-q08 Z_Y = Z_Δ/3 (상전압·상전류 관계에서 유도)', () => {
    // 같은 선간전압 VL, 선전류 IL 을 내는 두 결선
    const VL = 200, IL = 12;
    const ZDelta = VL / (IL / Math.sqrt(3)); // Δ: 상전압 VL, 상전류 IL/√3
    const ZY = VL / Math.sqrt(3) / IL; // Y: 상전압 VL/√3, 상전류 IL
    expect(ZDelta / ZY).toBeCloseTo(3, 12);
    // 문제의 값
    const zy = 30 / (ZDelta / ZY);
    expect(zy).toBeCloseTo(10, 12);
    expect(30 / Math.sqrt(3)).toBeCloseTo(17.3, 1);
    expectExact('cc-q08', '10 Ω');
  });
  it('cc-q09 1선 지락 Ig = 3E/(Z0+Z1+Z2) (순서분 조건에서 유도)', () => {
    // 조건: Ib=Ic=0 → I0=I1=I2=Ia/3 (a 변환의 역).  Va=0 → V0+V1+V2=0, V0=-Z0 I0, V1=E-Z1 I1, V2=-Z2 I2
    const E = 1, Z0 = 0.9, Z1 = 0.4, Z2 = 0.5;
    const I0 = E / (Z0 + Z1 + Z2); // 0 = E - (Z0+Z1+Z2) I0
    expect(E - Z0 * I0 - Z1 * I0 - Z2 * I0).toBeCloseTo(0, 12);
    const Ia = 3 * I0; // Ia = I0 + I1 + I2
    expect(Ia).toBeCloseTo((3 * E) / (Z0 + Z1 + Z2), 12);
    expect(I0).toBeCloseTo(E / (Z0 + Z1 + Z2), 12); // 보기 ①: 영상전류일 뿐
    expectExact('cc-q09', '$\\dfrac{3E}{Z_0+Z_1+Z_2}$');
  });
  it('cc-q10 a² = 1∠240°', () => {
    expect(Math.cos(deg(240))).toBeCloseTo(-0.5, 12);
    expect(Math.sin(deg(240))).toBeCloseTo(-Math.sqrt(3) / 2, 12);
    expectExact('cc-q10', '$-\\dfrac12-j\\dfrac{\\sqrt3}{2}$');
  });
  it('cc-q11 τ = L/R', () => {
    expect(0.5 / 10).toBe(0.05);
    expectExact('cc-q11', '0.05 s');
  });
  it('cc-q12 τ = RC, t=τ 에서 63.2 %', () => {
    expect(1e3 * 10e-6).toBeCloseTo(0.01, 12);
    expect(firstOrderStep(0.01, 0.01)).toBeCloseTo(0.632, 3);
    expect(1 - firstOrderStep(1, 1)).toBeCloseTo(0.368, 3);
    expectExact('cc-q12', '10 ms, 63.2 %');
  });
  it('cc-q13 폐루프 G/(1+GH)', () => {
    // 분자 10, 분모 (s+1)+10 = s+11
    const s = 3;
    const G = 10 / (s + 1);
    expect(G / (1 + G * 1)).toBeCloseTo(10 / (s + 11), 12);
    expect(1 / (1 + G)).toBeCloseTo((s + 1) / (s + 11), 12);
    expectExact('cc-q13', '$\\dfrac{10}{s+11}$');
  });
  it('cc-q14 최종값 lim sF(s)', () => {
    const sF = (s: number) => (s * 5) / (s * (s + 2));
    expect(sF(1e-9)).toBeCloseTo(2.5, 6);
    expect(5 / 2).toBe(2.5);
    expect(sF(1e9)).toBeCloseTo(0, 6); // 초기값
    expectExact('cc-q14', '2.5');
  });
  it('cc-q15 ωn, ζ', () => {
    const wn = Math.sqrt(16);
    expect(wn).toBe(4);
    expect(4 / (2 * wn)).toBe(0.5);
    expect(4 / (2 * 16)).toBe(0.125);
    expectExact('cc-q15', '$\\omega_n=4$, $\\zeta=0.5$');
  });
  it('cc-q16 Mp', () => {
    expect(overshoot(0.5) * 100).toBeCloseTo(16.3, 1);
    expect(overshoot(Math.SQRT1_2) * 100).toBeCloseTo(4.3, 1);
    expectExact('cc-q16', '16.3 %');
  });
  it('cc-q17 루스: s³+2s²+3s+K', () => {
    expect((2 * 3 - 6) / 2).toBe(0);
    for (const K of [0.5, 3, 5.9]) {
      expect(signChanges(routh3(2, 3, K)), `K=${K}`).toBe(0);
      expect(Math.max(...roots([1, 2, 3, K]).map((r) => r.re)), `K=${K}`).toBeLessThan(0);
    }
    for (const K of [6.1, 10, -1]) {
      expect(signChanges(routh3(2, 3, K)), `K=${K}`).toBeGreaterThan(0);
      expect(Math.max(...roots([1, 2, 3, K]).map((r) => r.re)), `K=${K}`).toBeGreaterThan(0);
    }
    expectExact('cc-q17', '$0<K<6$');
  });
  it('cc-q18 10/(jω): 기울기·ω=10 에서 이득', () => {
    const db = (w: number) => 20 * Math.log10(10 / w);
    expect(db(10)).toBeCloseTo(0, 12);
    expect(db(100) - db(10)).toBeCloseTo(-20, 12);
    expect(db(1)).toBeCloseTo(20, 12);
    expectExact('cc-q18', '−20 dB/dec, 0 dB');
  });
  it('cc-q19 GM: 2/(s(s+1)(s+2)) = 1/(s(1+s)(1+0.5s))', () => {
    const wpc = phaseCrossover(1, 0.5);
    expect(wpc).toBeCloseTo(Math.SQRT2, 12);
    expect(bodeType1(1, 1, 0.5, wpc).phaseDeg).toBeCloseTo(-180, 9);
    const mag = 2 / (wpc * Math.hypot(1, wpc) * Math.hypot(2, wpc));
    expect(mag).toBeCloseTo(1 / 3, 12);
    expect(20 * Math.log10(1 / mag)).toBeCloseTo(9.54, 2);
    // 3.52 dB: (s+2) = 2(1+0.5s) 로 묶고 분자 2 를 남긴 경우 |GH| = 2/3
    expect(20 * Math.log10(1 / (2 * mag))).toBeCloseTo(3.52, 2);
    expect(20 * Math.log10(1.5)).toBeCloseTo(3.52, 2);
    expect(20 * Math.log10(2)).toBeCloseTo(6.02, 2);
    expect(gainMarginDb(1, 1, 0.5)).toBeCloseTo(9.54, 2);
    expectExact('cc-q19', '9.54 dB');
  });

  it('도해: 문제가 정한 값은 visual.props 에 있다', () => {
    expect(getQuestion('cc-q01')!.visual).toEqual({ type: 'phasor', props: { mode: 'vi', angleDeg: 60 } });
    expect(getQuestion('cc-q02')!.visual).toEqual({ type: 'phasor', props: { mode: 'power', angleDeg: 53 } });
    expect(getQuestion('cc-q05')!.visual).toEqual({ type: 'waveform', props: { mode: 'resonance', q: 10 } });
    expect(getQuestion('cc-q06')!.visual).toEqual({ type: 'phasor', props: { mode: 'threePhase' } });
    expect(getQuestion('cc-q10')!.visual).toMatchObject({ props: { mode: 'threePhase', showOperator: true } });
    expect(getQuestion('cc-q12')!.visual).toEqual({ type: 'stepResponse', props: { order: 1, tau: 1 } });
    expect(getQuestion('cc-q15')!.visual).toEqual({ type: 'stepResponse', props: { order: 2, zeta: 0.5, wn: 4 } });
    expect(getQuestion('cc-q16')!.visual).toEqual({ type: 'stepResponse', props: { order: 2, zeta: 0.5, wn: 4 } });
    expect(getQuestion('cc-q19')!.visual).toEqual({ type: 'bode', props: { model: 'type1third', K: 1, T1: 1, T2: 0.5 } });
    // 그림과 무관한 문항은 개념 도해로 대체되지 않는다
    expect(getQuestion('cc-q08')!.visual).toEqual({ type: 'circuit', props: { template: 'wyeDelta' } });
    expect(getQuestion('cc-q07')!.visual).toEqual({ type: 'twoWattmeter', props: { w1: 500, w2: 300 } });
    expect(getQuestion('cc-q09')!.visual).toEqual({ type: 'sequenceNetwork', props: { z0: 0.1, z1: 0.2, z2: 0.2 } });
    expect(getQuestion('cc-q17')!.visual).toEqual({ type: 'polePlane', props: { K: 3 } });
    expect(getQuestion('cc-q18')!.visual).toEqual({ type: 'bode', props: { model: 'integrator', K: 10 } });
  });
  it('개수와 정답 위치', () => {
    expect(concepts).toHaveLength(8);
    expect(questions).toHaveLength(19);
    const cnt = [0, 0, 0, 0];
    questions.forEach((q) => cnt[q.answer]++);
    expect(Math.max(...cnt)).toBeLessThanOrEqual(6);
    const seq = questions.map((q) => q.answer);
    // 어떤 연속 6문항 창도 주기 2·3·4 로 반복되지 않는다
    for (let i = 0; i + 6 <= seq.length; i++) {
      for (const p of [2, 3, 4]) {
        const w = seq.slice(i, i + 6);
        expect(w.every((v, j) => j < p || v === w[j - p]), `q${i + 1}부터 주기 ${p}`).toBe(false);
      }
    }
    // 개념별 첫 문항 정답 위치가 모두 같은 패턴이 되지 않는다
    const starts = ['cc-phasor', 'cc-resonance', 'cc-threephase', 'cc-symmetric', 'cc-transient', 'cc-transfer', 'cc-second', 'cc-stability']
      .map((c) => questions.find((q) => q.conceptIds[0] === c)!.answer);
    expect(Math.max(...[0, 1, 2, 3].map((k) => starts.filter((v) => v === k).length))).toBeLessThanOrEqual(3);
  });
});
