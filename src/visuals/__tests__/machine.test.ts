import { describe, it, expect } from 'vitest';
import {
  bestLoad, conductorEmf, dcEmf, efficiency, inductionSplit, inductionTorque, maxTorqueSlip, maxTorque, openCircuitVoltage, openDeltaPower, phaseGap,
  regulationParts, seriesSpeed, shaftTorque, shuntSpeed, syncMachine, syncSpeed, terminalVoltage,
} from '../math/machine';

describe('토크-슬립', () => {
  it('최대토크는 s = r2/x 에서 k/(2x)', () => {
    expect(maxTorqueSlip(0.2)).toBeCloseTo(0.2);
    expect(inductionTorque(0.2, 0.2)).toBeCloseTo(maxTorque());
  });
  it('비례추이: r2를 3배 하면 최대토크 슬립 3배, 최대토크 불변, 기동토크 증가', () => {
    expect(maxTorqueSlip(0.6)).toBeCloseTo(0.6);
    expect(inductionTorque(0.6, 0.6)).toBeCloseTo(inductionTorque(0.2, 0.2));
    expect(inductionTorque(1, 0.6)).toBeGreaterThan(inductionTorque(1, 0.2));
  });
  it('동기속도(s=0)에서 토크 0', () => {
    expect(inductionTorque(0, 0.2)).toBe(0);
  });
});

describe('직류기', () => {
  it('4극 500도체 0.01 Wb 1200 rpm: 중권 100 V, 파권 200 V', () => {
    expect(dcEmf(4, 500, 0.01, 1200, 4)).toBeCloseTo(100, 9);
    expect(dcEmf(4, 500, 0.01, 1200, 2)).toBeCloseTo(200, 9);
  });
  it('도체 1개의 기전력 × 한 회로의 도체 수 = 유기기전력', () => {
    expect(conductorEmf(4, 0.01, 1200)).toBeCloseTo(0.8, 12);
    expect(conductorEmf(4, 0.01, 1200) * (500 / 4)).toBeCloseTo(dcEmf(4, 500, 0.01, 1200, 4), 9);
  });
  it('10 kW, 1000 rpm → 95.5 N·m', () => expect(shaftTorque(10, 1000)).toBeCloseTo(95.5, 9));
  it('정격에서 속도 1, 부하가 가벼우면 직권만 크게 빨라진다', () => {
    expect(seriesSpeed(1)).toBeCloseTo(1, 12);
    expect(shuntSpeed(1)).toBeCloseTo(1, 12);
    expect(seriesSpeed(0.4)).toBeCloseTo(2.667, 3);
    expect(shuntSpeed(0.4)).toBeCloseTo(1.067, 3);
  });
});

describe('변압기', () => {
  it('p 2 %, q 3 %, 역률 0.8: 지상 3.4 %, 진상 −0.2 %', () => {
    const lag = regulationParts(2, 3, 0.8);
    expect(lag.res).toBeCloseTo(1.6, 12);
    expect(lag.react).toBeCloseTo(1.8, 12);
    expect(lag.eps).toBeCloseTo(3.4, 12);
    expect(regulationParts(2, 3, 0.8, true).eps).toBeCloseTo(-0.2, 12);
    expect(regulationParts(2, 3, 1).eps).toBeCloseTo(2, 12);
  });
  it('철손 500 W, 전부하 동손 2,000 W → 부하율 0.5 에서 최대효율', () => {
    expect(bestLoad(500, 2000)).toBe(0.5);
    const at = (m: number) => efficiency(m, 150000, 500, 2000);
    expect(at(0.5)).toBeCloseTo(98.684, 3);
    for (const m of [0.25, 0.45, 0.55, 1]) expect(at(m)).toBeLessThan(at(0.5));
  });
  it('30° 어긋난 두 전압의 차는 52 %, 60° 면 100 %', () => {
    expect(phaseGap(30)).toBeCloseTo(0.5176, 4);
    expect(phaseGap(60)).toBeCloseTo(1, 12);
    expect(phaseGap(0)).toBe(0);
  });
});

describe('동기기', () => {
  it.each([0.5, 1.25, 1.6])('포화곡선: 계자전류가 단락비 %s 만큼이면 정격전압이고, 절반까지는 직선이다가 눕는다', (ks) => {
    expect(openCircuitVoltage(0, ks)).toBe(0);
    expect(openCircuitVoltage(ks, ks)).toBeCloseTo(1, 12);
    expect(openCircuitVoltage(ks / 2, ks) / openCircuitVoltage(ks / 4, ks)).toBeGreaterThan(1.95);
    expect(openCircuitVoltage(2 * ks, ks)).toBeLessThan(1.3);
  });
  it('동기속도', () => expect([2, 4, 6, 8].map((p) => syncSpeed(60, p))).toEqual([3600, 1800, 1200, 900]));
  it('단락비가 크면 변동률은 작고 최대출력은 크다', () => {
    const small = syncMachine(0.5);
    const large = syncMachine(2);
    expect(large.xs).toBe(0.5);
    expect(large.regulation).toBeCloseTo(0.36, 2);
    expect(small.regulation).toBeCloseTo(1.72, 2);
    expect(large.pmax).toBeCloseTo(2.72, 2);
    expect(small.pmax).toBeCloseTo(1.36, 2);
  });
  it('단자전압: 무부하에서 E, 정격전류에서 1', () => {
    for (const ks of [0.5, 1, 2]) {
      expect(terminalVoltage(ks, 0)).toBeCloseTo(syncMachine(ks).e, 12);
      expect(terminalVoltage(ks, 1)).toBeCloseTo(1, 9);
    }
  });
});

describe('변압기·유도기 출력', () => {
  it('V결선 √3 × 100 = 173.2 kVA', () => expect(openDeltaPower(100)).toBeCloseTo(173.2, 1));
  it('2차 입력 10 kW, 슬립 4 % → 동손 0.4, 출력 9.6', () => {
    const { copper, output } = inductionSplit(10, 0.04);
    expect(copper).toBeCloseTo(0.4, 12);
    expect(output).toBeCloseTo(9.6, 12);
  });
});
