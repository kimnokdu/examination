import { describe, expect, it } from 'vitest';
import { A, B, field, lines, OUT, radial, type Setup } from './shield.math';

const all: Setup[] = (['in', 'out'] as const).flatMap((where) => [true, false].flatMap((grounded) => [-0.7, -0.3, 0, 0.3, 0.7].map((off) => ({ where, grounded, off }))));
/** 반지름 r 인 구를 빠져나가는 전속 ÷ 4π (= 감싼 전하) */
function enclosed(s: Setup, r: number) {
  const n = 2000;
  let sum = 0;
  for (let i = 0; i < n; i++) { const th = ((i + 0.5) / n) * Math.PI; sum += radial(s, r, th) * Math.sin(th) * (Math.PI / n); }
  return (sum * r * r) / 2;
}

describe('속이 빈 도체 공', () => {
  it('겉면에서는 전계가 면에 수직이다(도체가 등전위다)', () => {
    for (const s of all) for (const r of [A - 1e-7, B + 1e-7]) for (const th of [0.3, 1.2, 2.4]) {
      const [ex, eh] = field(s, r * Math.cos(th), r * Math.sin(th));
      expect(ex * Math.sin(th) - eh * Math.cos(th)).toBeCloseTo(0, 5);
    }
  });
  it('가우스의 정리: 빈 곳은 안의 전하, 띄운 껍질 밖은 전체 전하', () => {
    expect(enclosed({ where: 'in', grounded: false, off: 0.5 }, A - 1e-6)).toBeCloseTo(1, 4);
    expect(enclosed({ where: 'in', grounded: false, off: 0.5 }, 2)).toBeCloseTo(1, 4);
    expect(enclosed({ where: 'in', grounded: true, off: 0.5 }, 2)).toBeCloseTo(0, 6);
    expect(enclosed({ where: 'out', grounded: false, off: 0 }, B + 1e-6)).toBeCloseTo(0, 4);
    expect(enclosed({ where: 'out', grounded: true, off: 0 }, B + 1e-6)).toBeCloseTo(-B / OUT, 4);
  });
  it('밖의 전하는 빈 곳에 전계를 만들지 못한다', () => {
    for (const grounded of [true, false]) expect(field({ where: 'out', grounded, off: 0 }, 0.3, 0.4)).toEqual([0, 0]);
  });
  it('띄운 껍질 밖의 전계는 안 전하의 자리와 상관없다', () => {
    const at = (off: number) => field({ where: 'in', grounded: false, off }, 1.5, 1);
    expect(at(-0.7)).toEqual(at(0.7));
  });
  it('전기력선: 안 전하의 선은 모두 안쪽 면에서 끝나고, 띄운 껍질은 들어온 수만큼 내보낸다', () => {
    for (const s of all) {
      const ls = lines(s);
      if (s.where === 'in') {
        expect(ls.filter((l) => l.from === 'charge').every((l) => l.to === 'inner')).toBe(true);
        expect(ls.filter((l) => l.from === 'outer')).toHaveLength(s.grounded ? 0 : 12);
      } else {
        const into = ls.filter((l) => l.to === 'outer').length;
        expect(into).toBeGreaterThan(2);
        expect(ls.filter((l) => l.from === 'outer')).toHaveLength(s.grounded ? 0 : into);
      }
    }
  });
});
