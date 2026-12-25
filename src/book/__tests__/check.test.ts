import { describe, expect, it } from 'vitest';
import { agrees, misstated, numbersIn, results, shows, unused } from './check';

const values = (t: string) => numbersIn(t).map((n) => n.value);

describe('예제의 셈을 살피는 도구', () => {
  it('글과 식의 수를 읽는다', () => {
    expect(values('1,746 rpm, 1{,}200, 0.03')).toEqual([1746, 1200, 0.03]);
    expect(values('9\\times10^9\\times5\\times10^{-9}')).toEqual([9e9, 5e-9]);
    expect(values('\\dfrac{120\\times60}{4}')).toEqual([120, 60, 4]);
    expect(values('\\frac{3}{2}')).toContain(1.5);
    expect(values('x^2+E_1\\\\[4pt]')).toEqual([]);
  });
  it('답의 값이 글에 있어야 한다', () => {
    expect(shows('$F=1\\times10^{-5}$ N', '1e-5')).toBe(true);
    expect(shows('회전속도는 1,140 rpm', '1140')).toBe(true);
    expect(shows('$E_y=-3$', '-3')).toBe(true);
    expect(shows('$E_y=3$', '-3')).toBe(false);
    expect(shows('답은 0.4 m', '0.6')).toBe(false);
    expect(shows('15 V/m', '5')).toBe(false);
  });
  it('물음의 수나 풀이의 결과만 바꾸면 알아챈다', () => {
    const checks = [{ expr: '9e9*5e-9/3^2', want: '5' }];
    expect(unused('$5\\times10^{-9}$ C에서 3 m 떨어진 점', checks)).toEqual([]);
    expect(unused('$5\\times10^{-9}$ C에서 4 m 떨어진 점', checks)).toEqual([4]);
    expect(unused('3상 4극 전동기의 2차', [])).toEqual([4]);
    const answer = (v: number) => results(`E&=9\\times10^9\\times\\frac{5}{3^2} \\\\[4pt] &=${v}\\ \\mathrm{V/m}`);
    expect([answer(5), answer(6)].map((r) => unused(r, checks))).toEqual([[], [6]]);
  });
  it('단위를 붙인 답과 굵은 수는 10의 거듭제곱까지 같아야 한다', () => {
    const checks = [{ expr: '0.05*60', want: '3' }];
    const wrong = (t: string) => misstated(t, '', checks);
    expect(wrong('주파수는 $0.05\\times60=3$ Hz이고')).toEqual([]);
    expect(wrong('주파수는 $0.05\\times60=5$ Hz이고')).toEqual([5]);
    expect(wrong('$$ f&=5\\ \\mathrm{Hz} $$')).toEqual([5]);
    expect(wrong('A가 **70 V 높다.**')).toEqual([70]);
    expect(wrong('$x=5$ 이고 **4극**, **2차** 쪽, 약 **1.5배**다')).toEqual([]);
    // 접두어가 붙은 단위는 바꾼 값이어도 되고, 물음의 수를 다시 적어도 된다
    expect(misstated('$q=5\\ \\mathrm{nC}$, $s=3$%, **25 cm**, $l=0.25\\ \\mathrm m$', '25 cm 간 점', [{ expr: '5e-9', want: '5e-9' }, { expr: '0.03', want: '0.03' }])).toEqual([]);
    expect(misstated('$$ A=4\\ \\mathrm{mm^2} $$, $E=9\\times10^{3}\\ \\mathrm{V/m}$', '', [{ expr: '4e-6', want: '4e-6' }, { expr: '9', want: '9' }])).toEqual([9000]);
  });
  it('답에 적은 자릿수까지 맞으면 맞다', () => {
    expect([agrees('2*cos(30)', '1.73'), agrees('2*cos(30)', '1.74'), agrees('1/eps0', '1.13e11')]).toEqual([true, false, true]);
  });
});
