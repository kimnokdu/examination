import { describe, expect, it } from 'vitest';
import { cascade, live, NETS, supplied, type Fault, type Form } from './feeder.math';

const table = (form: Form) => (['none', 'trunk', 'far', 'branch'] as Fault[]).map((f) => supplied(form, f));

describe('배전선의 형태', () => {
  it('고장 뒤에 전기를 받는 수용가 수', () => {
    expect(table('radial')).toEqual([3, 0, 2, 2]);
    expect(table('loop')).toEqual([3, 3, 3, 2]);
    expect(table('bank')).toEqual([3, 0, 3, 2]);
    expect(table('net')).toEqual([3, 3, 3, 2]);
  });
  it('선의 끝점은 모두 마디에 있고, 열리는 선과 고장 표시가 짝을 이룬다', () => {
    for (const net of Object.values(NETS)) {
      for (const x of net.edges) { expect(net.nodes[x.a]).toBeDefined(); expect(net.nodes[x.b]).toBeDefined(); }
      expect(live(net, 'none').size).toBeGreaterThan(5);
    }
  });
});

describe('캐스케이딩', () => {
  it('셋이 나눠 진 부하가 용량을 넘지 않으면 (부하 75 % 이하) 거기서 멈춘다', () => {
    for (const load of [0.5, 0.7, 0.75]) {
      const steps = cascade(load, false);
      expect(steps).toHaveLength(2);
      expect(steps[1].fed.every(Boolean)).toBe(true);
    }
  });
  it('넘으면 남은 변압기가 모두 차례로 떨어져 구간이 다 꺼진다', () => {
    const steps = cascade(0.8, false);
    expect(steps.map((s) => s.alive.filter(Boolean).length)).toEqual([4, 3, 2, 1, 0]);
    expect(steps.slice(1, 4).map((s) => Math.round(s.each * 100))).toEqual([107, 160, 320]);
    expect(steps[4].fed.some(Boolean)).toBe(false);
  });
  it('구분 퓨즈가 있으면 고장 난 구간만 꺼진다', () => {
    const steps = cascade(0.9, true);
    expect(steps[1].fed).toEqual([true, false, true, true]);
    expect(steps[1].each).toBe(0.9);
  });
});
