import { describe, expect, it } from 'vitest';
import { atShare, balance, paths, TRAIN, type Edge, type Mode, type Wire } from './feeding.math';

const XS = Array.from({ length: 95 }, (_, k) => 0.04 + k * 0.01);
const segment = (es: Edge[], wire: Wire, x: number) => es.find((e) => e.kind === 'line' && e.a.wire === wire && e.a.x <= x && x < e.b.x)!.i;

describe('급전 방식과 전류의 길', () => {
  it.each(['direct', 'bt', 'at'] as Mode[])('%s: 어느 자리에서도 마디마다 전류의 합이 0이다', (mode) => {
    for (const x of XS) {
      const es = paths(mode, x);
      for (const [node, v] of balance(es)) expect(Math.abs(v), `${mode} ${x.toFixed(2)} ${node}`).toBeLessThan(1e-9);
      for (const e of es) if (e.kind === 'train') expect(e.i).toBe(TRAIN);
    }
  });
  it('BT: BT 가 있는 자리에서 전차선과 부급전선의 전류는 크기가 같고 방향이 반대다', () => {
    for (const x of XS) for (const p of [0.25, 0.7]) {
      if (Math.abs(x - p) < 1e-6) continue;
      const es = paths('bt', x);
      expect(segment(es, 'feed', p)).toBeCloseTo(-segment(es, 'cat', p));
    }
  });
  it('AT: 첫 구간을 벗어나면 변전소와 AT1 사이의 레일 전류는 0이고, 두 선에는 절반씩 흐른다', () => {
    const es = paths('at', 0.75);
    expect(segment(es, 'rail', 0.2)).toBeCloseTo(0);
    expect(segment(es, 'cat', 0.2)).toBe(50);
    expect(segment(es, 'feed', 0.2)).toBe(-50);
    expect(atShare(0.75)).toMatchObject({ a: 50, b: 50 });
  });
  it('AT: 나뉜 몫의 합은 열차 전류이고 반쪽은 정수다', () => {
    for (const x of XS) {
      const s = atShare(x);
      expect(s.a + s.b).toBe(TRAIN);
      expect(Number.isInteger(s.a / 2)).toBe(true);
    }
  });
});
