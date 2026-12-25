import { describe, expect, it } from 'vitest';
import { averageDc, rectifiedSample } from '../../../visuals/math/rectifier';
import { CIRCUITS, currentPath, sourceVoltage, type Circuit, type Pt } from './rectifier-circuit.math';
import { conducting, diodeOneVoltage, figures, output, type DiodeRectifier } from './rectifier-waves.math';
import { doublerCycle } from './voltage-doubler.math';

const { PI, sqrt } = Math;
const KINDS = Object.keys(CIRCUITS) as DiodeRectifier[];
const EXACT: Record<DiodeRectifier, { average: number; rms: number; peak: number }> = {
  half: { average: sqrt(2) / PI, rms: 1 / sqrt(2), peak: sqrt(2) },
  center: { average: (2 * sqrt(2)) / PI, rms: 1, peak: 2 * sqrt(2) },
  bridge: { average: (2 * sqrt(2)) / PI, rms: 1, peak: sqrt(2) },
  'three-half': { average: (3 * sqrt(6)) / (2 * PI), rms: sqrt(2 * (0.5 + (3 * sqrt(3)) / (8 * PI))), peak: sqrt(6) },
  'three-full': { average: (3 * sqrt(2)) / PI, rms: sqrt(2 * (0.5 + (3 * sqrt(3)) / (4 * PI))), peak: sqrt(2) },
};

describe('다이오드 정류의 값', () => {
  it.each(KINDS)('%s: 수치적분이 식과 같다', (k) => {
    const f = figures(k);
    expect(f.average).toBeCloseTo(EXACT[k].average, 5);
    expect(f.rms).toBeCloseTo(EXACT[k].rms, 5);
    expect(f.peakInverse).toBeCloseTo(EXACT[k].peak, 5);
  });
  it('본문의 계수, 맥동률, 정류효율, 첨두역전압/E_d', () => {
    const row = (k: DiodeRectifier) => {
      const f = figures(k);
      return [f.average.toFixed(2), (f.ripple * 100).toFixed(1), (f.efficiency * 100).toFixed(1), (f.peakInverse / f.average).toFixed(2)];
    };
    expect(row('half')).toEqual(['0.45', '121.1', '40.5', '3.14']);
    expect(row('center')).toEqual(['0.90', '48.3', '81.1', '3.14']);
    expect(row('bridge')).toEqual(['0.90', '48.3', '81.1', '1.57']);
    expect(row('three-half')).toEqual(['1.17', '18.3', '96.8', '2.09']);
    expect(row('three-full')).toEqual(['1.35', '4.2', '99.8', '1.05']);
  });
  it('앱의 정류 도해와 같은 파형과 평균', () => {
    const old = { half: 'half', bridge: 'full', 'three-half': 'threeHalf', 'three-full': 'threeFull' } as const;
    for (const [mine, theirs] of Object.entries(old)) {
      const k = mine as DiodeRectifier;
      expect(figures(k).average).toBeCloseTo(averageDc(theirs, 1), 2);
      // 그 도해는 상전압의 최댓값을 1 로 그린다
      const scale = k === 'three-full' ? sqrt(2 / 3) : sqrt(2);
      for (let d = 1; d < 360; d += 7) expect(output(k, (d * PI) / 180)).toBeCloseTo(scale * rectifiedSample(theirs, (d * PI) / 180), 9);
    }
  });
});

const key = (p: Pt) => p.join(',');
/** 두 점이 그려진 것 하나로 이어지는가. 지나온 것의 종류를 돌려준다 */
function hop(c: Circuit, a: Pt, b: Pt) {
  const same = (p: Pt, q: Pt) => key(p) === key(q);
  // 곧은 도선 위의 두 점
  const on = (p: Pt, u: Pt, v: Pt) => (v[0] - u[0]) * (p[1] - u[1]) === (v[1] - u[1]) * (p[0] - u[0]) && (p[0] - u[0]) * (p[0] - v[0]) <= 0 && (p[1] - u[1]) * (p[1] - v[1]) <= 0;
  if (c.wires.some((w) => w.some((p, i) => i > 0 && on(a, w[i - 1], p) && on(b, w[i - 1], p)))) return { kind: 'wire' as const };
  const d = c.diodes.find((x) => (same(x.from, a) && same(x.to, b)) || (same(x.to, a) && same(x.from, b)));
  if (d) return { kind: 'diode' as const, id: d.id, forward: same(d.from, a) };
  const s = c.sources.find((x) => (same(x.a, a) && same(x.b, b)) || (same(x.b, a) && same(x.a, b)));
  if (s) return { kind: 'source' as const, id: s.id, toA: same(s.a, b) };
  if (same(c.load.top, a) && same(c.load.bottom, b)) return { kind: 'load' as const };
  return null;
}

describe('그림의 선만 따라간 전류', () => {
  it.each(KINDS)('%s: 선이 이어지고, 켜진 다이오드만 순방향으로, 전원의 전압 합이 출력과 같다', (k) => {
    const c = CIRCUITS[k];
    for (let d = 3; d < 360; d += 5) {
      const wt = (d * PI) / 180;
      const path = currentPath(k, wt);
      if (!path.length) { expect(output(k, wt)).toBeCloseTo(0, 9); continue; }
      expect(key(path[0])).toBe(key(path.at(-1)!));
      const passed: string[] = [];
      let emf = 0;
      let loads = 0;
      for (let i = 1; i < path.length; i++) {
        const h = hop(c, path[i - 1], path[i]);
        expect(h, `${d}°: ${key(path[i - 1])} → ${key(path[i])}`).not.toBeNull();
        if (h!.kind === 'diode') { expect(h!.forward).toBe(true); passed.push(h!.id); }
        if (h!.kind === 'source') emf += (h!.toA ? 1 : -1) * sourceVoltage(k, h!.id, wt);
        if (h!.kind === 'load') loads++;
      }
      expect(passed.sort()).toEqual(conducting(k, wt).sort());
      expect(loads).toBe(1);
      expect(emf).toBeCloseTo(output(k, wt), 9);
      // D1 이 흐르는 동안에는 D1 에 전압이 걸리지 않는다
      if (passed.includes('D1')) expect(diodeOneVoltage(k, wt)).toBeCloseTo(0, 9);
      else expect(diodeOneVoltage(k, wt)).toBeLessThanOrEqual(1e-9);
    }
  });
});

describe('배전압', () => {
  it('부하가 없으면 두 콘덴서가 √2E 씩, 출력 2√2E', () => {
    for (const x of doublerCycle(Infinity)) { expect(x.v1 + x.v2).toBeCloseTo(2, 4); expect(x.d1 || x.d2).toBe(false); }
  });
  it('부하가 있으면 꼭대기 앞에서만 잠깐 채우고 출력은 2√2E 보다 낮다', () => {
    const c = doublerCycle(20);
    const out = c.map((x) => x.v1 + x.v2);
    expect(Math.max(...out)).toBeLessThan(2);
    expect(Math.min(...out)).toBeGreaterThan(1.4);
    const share = c.filter((x) => x.d1).length / c.length;
    expect(share).toBeGreaterThan(0.03);
    expect(share).toBeLessThan(0.2);
    expect(c.some((x) => x.d1 && x.d2)).toBe(false);
    // 다이오드가 막는 전압은 2√2E 를 넘지 않는다
    expect(Math.max(...c.map((x) => x.v1 - x.s))).toBeLessThanOrEqual(2);
  });
});
