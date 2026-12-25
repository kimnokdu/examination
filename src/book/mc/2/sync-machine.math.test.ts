import { describe, expect, it } from 'vitest';
import { cross } from '../../em/5/current.math';
import { armatureAngle, coilFlux, cycleTicks, neededEmf, outCurrents, phaseEmf, phaseVoltage, RAD, reactionName, reactionParts, rimSpeed, rotorAt, syncSpeed, TAU, terminalVoltage } from './sync-machine.math';

const around = Array.from({ length: 24 }, (_, i) => (i * TAU) / 24);

describe('3상 기전력', () => {
  it('자속이 변하는 빠르기에 음의 부호를 붙인 것이고, v × B 의 방향과 같다', () => {
    const h = 1e-5;
    for (const r of around) {
      expect(phaseEmf(r).a).toBeCloseTo(-(coilFlux(r + h) - coilFlux(r - h)) / (2 * h), 4);
      // 도체 a(90°)에 닿는 바깥쪽 자속밀도는 cos(90° − r). 자계가 −x 로 지나가므로 도체는 자계에서 보아 +x 로 간다
      const B = Math.cos(Math.PI / 2 - r);
      expect(phaseEmf(r).a).toBeCloseTo(cross([1, 0, 0], [0, B, 0])[2]);
    }
  });
  it('반시계로 돌면 a, b, c 차례로 가장 커진다', () => {
    expect(phaseEmf(90 * RAD).a).toBeCloseTo(1);
    expect(phaseEmf(210 * RAD).b).toBeCloseTo(1);
    expect(phaseEmf(330 * RAD).c).toBeCloseTo(1);
  });
  it('동기속도, 유기기전력, 주변속도', () => {
    expect(syncSpeed(60, 4)).toBe(1800);
    expect(phaseVoltage(60, 100, 0.1, 0.9)).toBeCloseTo(2397.6);
    expect(rimSpeed(2.5, 360)).toBeCloseTo(47.12, 2);
  });
});

describe('전기자 반작용', () => {
  const [lag, lead] = [90 * RAD, -90 * RAD];
  it('발전기: 동상은 교차, 지상 90°는 감자, 진상 90°는 증자', () => {
    expect(reactionParts(0, 'generator').d).toBeCloseTo(0);
    expect(reactionParts(0, 'generator').q).toBeCloseTo(-1);
    expect(reactionParts(lag, 'generator').d).toBeCloseTo(-1);
    expect(reactionParts(lead, 'generator').d).toBeCloseTo(1);
  });
  it('전동기는 반대다', () => {
    for (const psi of [lag, 0.4, 0, lead]) {
      const [g, m] = [reactionParts(psi, 'generator'), reactionParts(psi, 'motor')];
      expect(m.d).toBeCloseTo(-g.d); expect(m.q).toBeCloseTo(-g.q);
    }
  });
  it('회전자와 같은 속도로 돌아 회전자에서 보면 서 있다', () => {
    for (const mode of ['generator', 'motor'] as const) for (const wt of around) {
      const rel = armatureAngle(wt, 0.7, mode) - rotorAt(wt);
      const want = reactionParts(0.7, mode);
      expect(Math.cos(rel)).toBeCloseTo(want.d); expect(Math.sin(rel)).toBeCloseTo(want.q);
    }
  });
  it('발전기의 전류는 기전력과 같은 쪽이라 전력이 나가고, 전동기는 반대다', () => {
    for (const [mode, sign] of [['generator', 1], ['motor', -1]] as const) for (const wt of around) {
      const [e, i] = [phaseEmf(rotorAt(wt)), outCurrents(wt, 0.5, mode)];
      expect(e.a * i.a + e.b * i.b + e.c * i.c).toBeCloseTo(sign * 1.5 * Math.cos(0.5));
    }
  });
});

describe('동기임피던스', () => {
  it('지상이면 전압이 내리고 진상이면 오른다. V + jXI 의 크기는 언제나 E', () => {
    for (const x of [0.2, 0.6]) {
      expect(terminalVoltage(x, 90 * RAD).v).toBeCloseTo(1 - x);
      expect(terminalVoltage(x, -90 * RAD).v).toBeCloseTo(1 + x);
      for (const th of [-90, -37, 0, 37, 90]) expect(neededEmf(terminalVoltage(x, th * RAD).v, x, 1, th * RAD)).toBeCloseTo(1);
    }
  });
  it('예제: 상전압 1500 V, 100 A, 7 Ω, 역률 0.8 지상이면 2000 V', () => {
    expect(neededEmf(1500, 100, 7, Math.acos(0.8))).toBeCloseTo(2000);
  });
});

it('작용의 이름은 발전기와 전동기에서 지상과 진상이 뒤바뀐다', () => {
  expect([90, 0, -90].map((d) => reactionName(d, 'generator'))).toEqual(['감자작용', '교차자화작용', '증자작용']);
  expect([90, 0, -90].map((d) => reactionName(d, 'motor'))).toEqual(['증자작용', '교차자화작용', '감자작용']);
  expect(reactionName(45, 'generator')).toContain('감자');
  expect(reactionName(-45, 'motor')).toContain('감자');
});

it('파형의 눈금은 기전력이 처음으로 되돌아오는 자리다. 속도가 반이면 같은 시간에 한 주기뿐이다', () => {
  expect(cycleTicks(2, 1).map(([, name]) => name)).toEqual(['0', '1주기', '2주기']);
  expect(cycleTicks(2, 0.5)).toEqual([[0, '0'], [2 * TAU, '1주기']]);
  for (const speed of [1, 0.5]) for (const [x] of cycleTicks(2, speed)) {
    const [a, b] = [phaseEmf(0.4), phaseEmf((x + 0.4 / speed) * speed)];
    expect(b.a).toBeCloseTo(a.a); expect(b.b).toBeCloseTo(a.b);
  }
});
