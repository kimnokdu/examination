import { describe, it, expect } from 'vitest';
import { parseRich, extractMath, tidy } from './parseRich';

describe('parseRich', () => {
  it('텍스트·인라인·블록 수식·굵게를 나눈다', () => {
    expect(parseRich('힘 $F=qE$ 이고 $$W=\\frac{1}{2}CV^2$$ **중요**')).toEqual([
      { kind: 'text', value: '힘 ' },
      { kind: 'math', value: 'F=qE', display: false },
      { kind: 'text', value: ' 이고 ' },
      { kind: 'math', value: 'W=\\frac{1}{2}CV^2', display: true },
      { kind: 'text', value: ' ' },
      { kind: 'bold', value: '중요' },
    ]);
  });
  it('수식이 없으면 텍스트 하나', () => {
    expect(parseRich('그냥 문장')).toEqual([{ kind: 'text', value: '그냥 문장' }]);
  });
  it('extractMath는 수식만 모은다', () => {
    expect(extractMath('a $x$ b $$y$$')).toEqual([
      { tex: 'x', display: false },
      { tex: 'y', display: true },
    ]);
  });
  it('굵은 글씨 속의 수식도 모은다', () => {
    expect(extractMath('**세기가 $E$ 인 곳** $x$')).toEqual([{ tex: 'E', display: false }, { tex: 'x', display: false }]);
  });
});

/** 붙여 둔 것은 〔〕로, 수식은 $로 보인다 */
const shown = (src: string) => tidy(parseRich(src)).map(function show(s): string {
  switch (s.kind) {
    case 'glue': return `〔${s.parts.map(show).join('')}〕`;
    case 'math': return s.display ? `$$${s.value}$$` : `$${s.value}$`;
    default: return s.value;
  }
}).join('').replaceAll('\u00a0', '_');

describe('tidy', () => {
  it('띄어 적은 조사와 문장 부호를 수식에 붙인다', () => {
    expect(shown('힘 $F$ 를 받고, 거리는 $r$ 이다.')).toBe('힘 〔$F$를〕 받고, 거리는 〔$r$이다.〕');
    expect(shown('점($x$)과 $a$, $b$ 에서')).toBe('〔점($x$)과〕 〔$a$,〕 〔$b$에서〕');
  });
  it('조사가 아닌 낱말은 띄운 채로 둔다', () => {
    expect(shown('$\\sqrt3$ 배, $Q$ 이동, $E$ 다음, $x$ 로그')).toBe('〔$\\sqrt3$〕 배, 〔$Q$〕 이동, 〔$E$〕 다음, 〔$x$〕 로그');
  });
  it('빈칸 없이 이어진 수식은 한 덩어리다', () => {
    expect(shown('$a$~$b$ 사이')).toBe('〔$a$~$b$〕 사이');
  });
  it('수와 단위 사이에서는 줄을 바꾸지 않는다', () => {
    expect(shown('1 J은 3 m에서 $10^{-6}$ C을 몇 V 로')).toBe('1_J은 3_m에서 〔$10^{-6}$_C을〕 몇_V 로');
  });
  it('단위에 괄호가 이어지면 괄호 앞에서는 줄을 바꿀 수 있다', () => {
    expect(shown('4 m(케이블)').replace('\u200b', '|')).toBe('4_m|(케이블)');
  });
  it('링크와 따로 세운 식은 건드리지 않는다', () => {
    expect(shown('$x$[다른 절](p:em/1-2) $$y$$ 이다')).toBe('〔$x$〕[다른 절](p:em/1-2) $$y$$ 이다');
  });
});
