import { describe, expect, it } from 'vitest';
import { A, B, CC, SIX, TAP, abs, add, arg, polar, scottCurrents, scottVoltages, sixWiring, sub, times, unit, type C } from './phase-convert.math';

const turn = (a: C, b: C) => (((arg(b) - arg(a)) % 360) + 360) % 360;

describe('스콧 결선', () => {
  it('두 2차 전압은 크기가 같고 T상이 M상보다 90° 앞선다', () => {
    const { m, t } = scottVoltages();
    expect(abs(t)).toBeCloseTo(abs(m), 12);
    expect(turn(m, t)).toBeCloseTo(90, 9);
    expect(abs(sub(A, times(0.5, add(B, CC))))).toBeCloseTo(TAP, 12);
  });
  it('평형 2상 부하는 평형 3상 전류가 된다', () => {
    for (const lag of [0, 37, -20]) {
      const i = scottCurrents(polar(1, -lag), polar(1, 90 - lag));
      for (const x of i) expect(abs(x)).toBeCloseTo(2 / Math.sqrt(3), 12);
      expect(abs(add(add(i[0], i[1]), i[2]))).toBeCloseTo(0, 12);
      expect(turn(i[1], i[0])).toBeCloseTo(120, 9);
      expect(turn(i[2], i[1])).toBeCloseTo(120, 9);
      // 전류는 제 상의 전압보다 역률각만큼 뒤진다
      expect(turn(i[0], A)).toBeCloseTo((lag + 360) % 360, 9);
    }
  });
  it('들어가는 전력과 나가는 전력이 같다', () => {
    const { m, t } = scottVoltages();
    const [im, it2]: C[] = [[0.7, -0.2], [0.1, 0.4]];
    const dot = (a: C, b: C) => a[0] * b[0] + a[1] * b[1];
    const i = scottCurrents(im, it2);
    expect(dot(A, i[0]) + dot(B, i[1]) + dot(CC, i[2])).toBeCloseTo(dot(m, im) + dot(t, it2), 12);
  });
});

describe('3상에서 6상', () => {
  it.each(SIX.map((s) => s.value))('%s: 단자 여섯이 60° 간격으로 같은 거리에 있다', (kind) => {
    const { windings, terminals } = sixWiring(kind);
    expect(terminals).toHaveLength(6);
    const r = abs(terminals[0]);
    const angles = terminals.map((p) => { expect(abs(p)).toBeCloseTo(r, 12); return (arg(p) + 360) % 360; }).sort((a, b) => a - b);
    angles.slice(1).forEach((a, i) => expect(a - angles[i]).toBeCloseTo(60, 9));
    // 권선의 전압은 제 상의 전압과 나란하고(거꾸로 감으면 반대) 크기가 같다
    for (const w of windings) {
      const v = sub(w.to, w.from);
      expect(abs(v)).toBeCloseTo(1, 12);
      const u = unit(w.phase);
      expect(Math.abs(v[0] * u[1] - v[1] * u[0])).toBeLessThan(1e-12);
    }
  });
  it('중심에서 단자까지는 권선 전압의 1, 1/√3, 1/2, 1, √3 배', () => {
    const want = [1, 1 / Math.sqrt(3), 0.5, 1, Math.sqrt(3)];
    SIX.forEach((s, i) => expect(abs(sixWiring(s.value).terminals[0])).toBeCloseTo(want[i], 12));
  });
});
