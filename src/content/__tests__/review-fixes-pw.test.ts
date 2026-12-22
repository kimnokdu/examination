import { describe, it, expect } from 'vitest';
import { getConcept, getQuestion } from '../index';

describe('전력공학 리뷰 반영', () => {
  it('도해의 수치가 문항과 같다', () => {
    expect(getQuestion('pw-q03')!.visual?.props).toEqual({ I: 100, R: 10, X: 20, pf: 0.8 });
    expect(getQuestion('pw-q14')!.visual?.props).toEqual({ peaks: [50, 30, 20], total: 80 });
    expect(getQuestion('pw-q16')!.visual?.props).toEqual({ Q: 20, H: 50, eta: 0.8 });
  });
  it('배전 요약이 부등률·부하율 분수를 명시한다', () => {
    const t = getConcept('pw-distribution')!.summary.join(' ');
    expect(t).not.toContain('대비');
    expect(t).toContain('부등률 $=\\dfrac{\\sum');
  });
  it('q09 는 지락 상태(fault: true)를 도해로 보여주고 버튼 안내가 없다', () => {
    const q = getQuestion('pw-q09')!;
    expect(q.steps.some((s) => s.highlight?.fault === true)).toBe(true);
    expect(q.steps.map((s) => s.text).join(' ')).not.toContain('버튼');
  });
  it('q05 함정이 복도체를 무관하다고 하지 않는다', () => {
    const t = getQuestion('pw-q05')!.steps.map((s) => s.text).join(' ');
    expect(t).not.toContain('무관');
    expect(t).toContain('정전용량을 늘려');
  });
  it('q12 지문이 정답(차전류 검출)을 드러내지 않는다', () => {
    expect(getQuestion('pw-q12')!.stem).not.toContain('차이');
  });
});
