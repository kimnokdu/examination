import { describe, it, expect } from 'vitest';
import { parseRich, extractMath } from './parseRich';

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
});
