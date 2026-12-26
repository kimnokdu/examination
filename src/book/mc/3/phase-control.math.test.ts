import { describe, expect, it } from 'vitest';
import { averageDc } from '../../../visuals/math/rectifier';
import { average, BOUNDARY, conductingThyristors, output, ZERO_AT, type Controlled, type Load } from './phase-control.math';
import { acOutput, acRms, chopperAt, chopperGain, cyclo, pwm, sineAmplitude, squareAt, INVERTER_TAU, type ChopperKind } from './convert.math';

const { PI, sqrt, cos } = Math;
const TAU = 2 * PI;
const mean = (f: (x: number) => number, to = TAU, n = 36000) => {
  let s = 0;
  for (let i = 0; i < n; i++) s += f(((i + 0.5) / n) * to);
  return s / n;
};
const KINDS: Controlled[] = ['half', 'full', 'three-half', 'three-full'];
const LOADS: Load[] = ['R', 'L'];

describe('위상제어 정류', () => {
  it.each(KINDS)('%s: 점호각 0~180° 의 수치적분이 식과 같다', (k) => {
    for (const load of LOADS)
      for (let a = 0; a <= (load === 'R' ? ZERO_AT[k] : 180); a += 15)
        expect(mean((w) => output(k, load, w, (a * PI) / 180)), `${load} ${a}`).toBeCloseTo(average(k, load, a), 3);
  });
  it('저항 부하의 식은 앱의 정류 도해와 같고, 경계까지는 R 과 L 이 같다', () => {
    const old = { half: 'half', full: 'full', 'three-half': 'threeHalf', 'three-full': 'threeFull' } as const;
    for (const k of KINDS) {
      for (let a = 0; a <= ZERO_AT[k]; a += 10) expect(average(k, 'R', a)).toBeCloseTo(averageDc(old[k], 1, a), 2);
      expect(average(k, 'R', ZERO_AT[k])).toBeCloseTo(0, 9);
      if (BOUNDARY[k]) expect(average(k, 'R', BOUNDARY[k])).toBeCloseTo(average(k, 'L', BOUNDARY[k]), 9);
    }
  });
  it('켜진 사이리스터의 전원이 e_d 를 만든다', () => {
    const phase = (i: number, w: number) => sqrt(2 / 3) * Math.sin(w - (i * TAU) / 3);
    const upper: Record<string, number> = { Th1: 0, Th3: 1, Th5: 2 };
    const lower: Record<string, number> = { Th4: 0, Th6: 1, Th2: 2 };
    for (const load of LOADS)
      for (const a of [0, 0.4, 1.3, 2])
        for (let w = 0.013; w < TAU; w += 0.1) {
          const on = conductingThyristors('three-full', load, w, a);
          if (on.length) expect(phase(upper[on[0]], w) - phase(lower[on[1]], w)).toBeCloseTo(output('three-full', load, w, a), 9);
          const h = conductingThyristors('three-half', load, w, a);
          if (h.length) expect(sqrt(3) * phase(Number(h[0][2]) - 1, w)).toBeCloseTo(output('three-half', load, w, a), 9);
          const f = conductingThyristors('full', load, w, a);
          if (f.length) expect((f[0] === 'Th1' ? 1 : -1) * sqrt(2) * Math.sin(w)).toBeCloseTo(output('full', load, w, a), 9);
        }
  });
  it('본문의 수', () => {
    expect(average('full', 'R', 60)).toBeCloseTo(0.675, 3);
    expect(1.35 * 200 * (1 + cos((150 * PI) / 180))).toBeCloseTo(36.2, 1);
  });
});

describe('초퍼', () => {
  it.each(['down', 'up'] as ChopperKind[])('%s: 코일 전압의 평균이 0, 콘덴서 전류의 평균이 0', (kind) => {
    for (const k of [0.2, 0.5, 0.75]) {
      // 강압: 스위치 쪽 마디의 평균 = V_o. 승압: 그 평균 = V_i
      expect(mean((u) => chopperAt(kind, k, u).vs, 1)).toBeCloseTo(kind === 'down' ? chopperGain(kind, k) : 1, 3);
      expect(mean((u) => chopperAt(kind, k, u).iC, 1)).toBeCloseTo(0, 3);
      expect(mean((u) => chopperAt(kind, k, u).iL, 1)).toBeCloseTo(1, 3);
      for (let u = 0.001; u < 1; u += 0.01) {
        const s = chopperAt(kind, k, u);
        expect(s.iL).toBeGreaterThan(0);
        // 승압은 꺼진 동안 내내 콘덴서를 채운다
        if (kind === 'up') expect(s.iC > 0).toBe(!s.on);
      }
    }
  });
});

describe('인버터', () => {
  it('코일이 있는 부하의 전류가 L di/dt + R i = v 를 따르고 반 주기마다 뒤집힌다', () => {
    const h = 1e-6;
    for (let u = 0.01; u < 1; u += 0.037) {
      const { v, i } = squareAt('L', u);
      const di = (squareAt('L', u + h).i - squareAt('L', u - h).i) / (2 * h);
      expect(INVERTER_TAU * di + i).toBeCloseTo(v, 4);
      expect(squareAt('L', u + 0.5).i).toBeCloseTo(-i, 9);
    }
    expect(squareAt('L', 0).i).toBeCloseTo(squareAt('L', 1 - 1e-9).i, 5);
  });
  it('사각파의 기본파는 4/π, n 차 고조파는 그 1/n', () => {
    const sq = (w: number) => squareAt('R', w / TAU).v;
    expect(sineAmplitude(sq)).toBeCloseTo(4 / PI, 4);
    for (const n of [3, 5, 7]) expect(sineAmplitude(sq, n)).toBeCloseTo(4 / PI / n, 3);
    expect(sineAmplitude(sq, 2)).toBeCloseTo(0, 4);
  });
  it('PWM 의 기본파는 변조율에 비례한다', () => {
    for (const mf of [9, 15, 21]) for (const ma of [0.2, 0.5, 0.8, 1]) expect(Math.abs(sineAmplitude((w) => pwm(ma, mf, w)) - ma)).toBeLessThan(0.01);
  });
});

describe('교류 위상제어와 사이클로컨버터', () => {
  it('실효값의 수치적분이 식과 같다', () => {
    for (const a of [0, 0.5, PI / 2, 2.5, PI]) expect(sqrt(mean((w) => acOutput(w, a) ** 2) / 0.5)).toBeCloseTo(acRms(a), 3);
    expect(acRms(PI / 2)).toBeCloseTo(1 / sqrt(2), 9);
  });
  it('출력의 주파수가 1/n 이고 평균이 0', () => {
    for (const n of [2, 3, 4]) {
      for (let w = 0.05; w < TAU; w += 0.3) expect(cyclo(n, w + PI * n).v).toBeCloseTo(-cyclo(n, w).v, 9);
      expect(mean((w) => cyclo(n, w).v, TAU * n)).toBeCloseTo(0, 9);
    }
  });
});
