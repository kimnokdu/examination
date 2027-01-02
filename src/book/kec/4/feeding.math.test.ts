import { describe, expect, it } from 'vitest';
import { AT_AT, atShare, balance, BOOSTER, BT_AT, paths, spans, TRAIN, type Edge, type Mode, type Wire } from './feeding.math';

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
  it.each(['direct', 'bt', 'at'] as Mode[])('%s: 시간 막대의 모든 자리(장치가 있는 자리 포함)에서 마디 합이 0이고, 표가 모든 선의 전류를 담는다', (mode) => {
    const fine = Array.from({ length: 1001 }, (_, k) => 0.06 + 0.84 * (k / 1000));
    for (const x of [...fine, ...BT_AT, ...BOOSTER.slice(0, 1), AT_AT[0]]) {
      const es = paths(mode, x);
      for (const [node, v] of balance(es)) expect(Math.abs(v), `${mode} ${x} ${node}`).toBeLessThan(1e-9);
      const list = spans(mode, x);
      expect(list.length, `${mode} ${x}`).toBeLessThanOrEqual(3);
      for (const s of list) expect([s.from, s.to], `${mode} ${x}`).not.toContain(s === list[list.length - 1] ? '' : '끝');
      for (const e of es) {
        if (e.kind !== 'line') continue;
        const mid = (e.a.x + e.b.x) / 2;
        const s = list.find((p) => p.a < mid && mid < p.b)!;
        expect(s.i[e.a.wire], `${mode} ${x} ${e.a.wire}`).toBeCloseTo(e.i);
      }
    }
  });
  it('AT: 두 반쪽 권선에는 레일에서 받은 전류의 절반씩이 흐른다', () => {
    for (const x of XS) for (const p of AT_AT) {
      const [c, f] = paths('at', x).filter((e) => e.kind === 'coil' && e.a.x === p);
      expect(c.i).toBe(f.i);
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
