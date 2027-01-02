import { describe, expect, it } from 'vitest';
import { bulge, CIRCUIT, CORE, drawnGap, fluxLoop, gapped, leakPath, mmf, reluctance } from './circuit.math';
import { coilPath, moment } from './coil.math';
import { coreH, MU0 } from './core.math';

describe('자기회로', () => {
  it('합성 자기저항은 1 + μs lg/lc 배이고, 암페어의 법칙과 맞는다', () => {
    const g = gapped(1);
    expect(g.ratio).toBeCloseTo(1 + (CIRCUIT.muS * 1e-3) / CIRCUIT.lc, 9);
    expect(g.Rc).toBeCloseTo(318310, -1);
    expect(g.Rg).toBeCloseTo(795775, -1);
    const H = [g.B / (CIRCUIT.muS * MU0), g.B / MU0];
    expect(H[0] * CIRCUIT.lc + H[1] * 1e-3).toBeCloseTo(CIRCUIT.N * CIRCUIT.I, 9);
    expect(gapped(0).ratio).toBe(1);
    expect(reluctance(2, 1000, 1e-3)).toBeCloseTo(2 * reluctance(1, 1000, 1e-3), 6);
  });
  it('포화하는 철심의 기자력은 곡선의 H 에 길이를 곱한 것과 공극의 것의 합이다', () => {
    const m = mmf(1, 1);
    expect(m.core).toBeCloseTo(coreH(1) * CIRCUIT.lc, 9);
    expect(m.gap).toBeCloseTo(795.8, 1);
    expect(m.total).toBeCloseTo(m.core + m.gap, 9);
    expect(mmf(1.6, 2).total).toBeLessThan(4000);
  });
  it('자속의 길은 코일 속에서 코일의 자계와 같은 방향(위)이고 공극에서는 아래로 간다', () => {
    const path = coilPath({ axis: 'y', sense: 1, center: [-CORE.x, 0, 0], len: 1.2, r: 0.46, turns: 8 });
    expect(moment(path, [-CORE.x, 0, 0])[1]).toBeGreaterThan(0);
    const loop = fluxLoop(0, 2);
    expect(loop[1][1]).toBeGreaterThan(loop[0][1]);
    const inGap = loop.filter(([x, y]) => x > 0 && Math.abs(y) <= drawnGap(2) / 2 + 1e-9);
    expect(inGap[inGap.length - 1][1]).toBeLessThan(inGap[0][1]);
    // 누설자속은 코일 위에서 아래로 돌아온다
    for (const s of [1, -1] as const) expect(leakPath(s, 0.5)[20][1]).toBeLessThan(leakPath(s, 0.5)[0][1]);
  });
  it('가장자리 퍼짐은 바깥 선은 밖으로, 안 선은 안으로, 공극이 넓을수록 크다', () => {
    expect(bulge(0.16, 2)).toBeGreaterThan(bulge(0.16, 1));
    expect(bulge(-0.16, 1)).toBeLessThan(0);
    expect(bulge(0, 3)).toBe(0);
    expect(bulge(0.16, 0)).toBe(0);
  });
});
