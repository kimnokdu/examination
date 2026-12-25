import { describe, expect, it } from 'vitest';
import { armatureMmf, compMmf, crossShare, currentSign, demagShare, fluxLines, gapField, groupField, interPole, mainMmf, neutralShift, poleFlux, totalMmf, type ReactionParams } from './armature-reaction.math';

const G: ReactionParams = { main: true, load: 1, mode: 'generator', comp: false, inter: false };
const M: ReactionParams = { ...G, mode: 'motor' };

describe('전기자 기자력', () => {
  it('도체의 전류가 만드는 자계와 같은 쪽이다', () => {
    for (const mode of ['generator', 'motor'] as const) {
      const [x, y] = groupField(0, mode, 'cross');
      expect(x).toBeCloseTo(0);
      // 위쪽으로 향하는 자계는 위(90°)에서 바깥, 아래에서 안쪽이다
      expect(Math.sign(y)).toBe(Math.sign(armatureMmf(90, { load: 1, mode })));
      expect(armatureMmf(-90, { load: 1, mode })).toBeCloseTo(-armatureMmf(90, { load: 1, mode }));
    }
    expect(currentSign(180, 'generator')).toBe(1);
    expect(currentSign(180, 'motor')).toBe(-1);
  });
  it('기울기는 그 자리의 전류가 정한다(암페어의 법칙)', () => {
    // 반시계로 갈 때 앞쪽 전류를 지나면 바깥쪽 기자력이 준다
    for (const d of [-60, 20, 60, 120, 200]) expect(Math.sign(armatureMmf(d + 1, G) - armatureMmf(d - 1, G))).toBe(-currentSign(d, 'generator'));
  });
});
describe('중성축', () => {
  it('발전기는 도는 쪽, 전동기는 반대쪽으로 같은 각만큼 옮겨 간다', () => {
    expect(neutralShift({ ...G, load: 0 })).toBeCloseTo(0);
    expect(neutralShift(G)).toBeCloseTo(17.03, 1);
    expect(neutralShift(M)).toBeCloseTo(-neutralShift(G));
    expect(neutralShift({ ...G, load: 0.5 })).toBeLessThan(neutralShift(G));
  });
  it('보상권선은 자극 밑을, 보극은 중성축을 되돌린다', () => {
    for (const m of [G, M]) {
      const c = { ...m, comp: true };
      for (const d of [-50, 0, 30, 150, 200]) expect(totalMmf(d, c)).toBeCloseTo(mainMmf(d));
      expect(Math.abs(neutralShift(c))).toBeGreaterThan(1);
      expect(neutralShift({ ...c, inter: true })).toBeCloseTo(0);
      expect(neutralShift({ ...m, inter: true })).toBeCloseTo(0);
    }
    expect(compMmf(0, { ...G, comp: true })).toBeCloseTo(0);
  });
  it('보극은 발전기에서 도는 쪽 앞의 주자극과, 전동기에서 뒤의 주자극과 극성이 같다', () => {
    // 위에서 반시계로 돌면 앞은 왼쪽(N), 뒤는 오른쪽(S)
    expect(interPole({ ...G, inter: true })).toBe('N');
    expect(interPole({ ...M, inter: true })).toBe('S');
    expect(interPole({ ...G, inter: true, load: 0 })).toBeNull();
  });
});
it('자극의 한쪽 끝은 세지고 한쪽 끝은 약해지며, 포화 때문에 모두 더하면 준다', () => {
  // 발전기: 도체가 빠져나가는 쪽(S극의 위, N극의 아래)이 세다. 전동기는 반대
  expect(gapField(50, G)).toBeGreaterThan(gapField(-50, G));
  expect(Math.abs(gapField(230, G))).toBeGreaterThan(Math.abs(gapField(130, G)));
  expect(gapField(50, M)).toBeLessThan(gapField(-50, M));
  expect(poleFlux({ ...G, load: 0 })).toBeCloseTo(1);
  expect(poleFlux(G)).toBeLessThan(0.99);
  expect(poleFlux(G)).toBeCloseTo(poleFlux(M));
  expect(poleFlux({ ...G, comp: true, inter: true })).toBeGreaterThan(poleFlux(G));
});
describe('자력선', () => {
  it('N극에서 S극으로 가고, 발전기에서는 가운데가 위로 기운다', () => {
    const up = (p: ReactionParams) => { const l = fluxLines(p); return l.reduce((s, { pts }) => s + pts[pts.length - 3][1] - pts[2][1], 0) / l.length; };
    for (const p of [G, M, { ...G, load: 0 }]) for (const { pts } of fluxLines(p)) { expect(pts[0][0]).toBeLessThan(-1.9); expect(pts[pts.length - 1][0]).toBeGreaterThan(1.9); }
    expect(up({ ...G, load: 0 })).toBeCloseTo(0, 1);
    expect(up(G)).toBeGreaterThan(0.2);
    expect(up(M)).toBeCloseTo(-up(G), 1);
  });
  it('전기자 자속만 있으면 전기자 속에서 위로 간다', () => {
    const l = fluxLines({ ...G, main: false }, 8);
    expect(l.length).toBe(8);
    for (const { pts, closed } of l) { expect(closed).toBe(true); expect(pts[5][1]).toBeGreaterThan(pts[0][1]); }
    expect(fluxLines({ ...G, main: false, load: 0 })).toEqual([]);
  });
});
describe('브러시를 옮길 때', () => {
  it('감자 도체는 주자속(+x)과 반대쪽, 교차 도체는 직각인 쪽의 자계를 만든다', () => {
    for (const b of [10, 25]) {
      const [x, y] = groupField(b, 'generator', 'demag');
      expect(x).toBeLessThan(0); expect(y).toBeCloseTo(0);
      const c = groupField(b, 'generator', 'cross');
      expect(c[1]).toBeGreaterThan(0); expect(c[0]).toBeCloseTo(0);
      // 전동기는 도는 쪽과 반대로 옮긴다. 이때도 감자다
      expect(groupField(-b, 'motor', 'demag')[0]).toBeLessThan(0);
    }
    expect(demagShare(10) + crossShare(10)).toBe(1);
    expect(demagShare(90)).toBe(1);
  });
});
