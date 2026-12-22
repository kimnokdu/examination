import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { htmlSub, svgSub } from '../common/sub';
import { textBoxes, textProblems, textWidth } from './textBoxes';

const draw = (s: string) =>
  render(<svg viewBox="0 0 200 40"><text x={10} y={20} fontSize="12">{svgSub(s)}</text></svg>).container.querySelector('svg')!;
const spans = (svg: Element) => [...svg.querySelectorAll('tspan')];

describe('아래첨자', () => {
  it('_ 뒤 한 글자만 내린다', () => {
    const svg = draw('jX_sI');
    expect(svg.textContent).toBe('jXsI');
    expect(spans(svg).map((n) => [n.textContent, n.getAttribute('font-size')])).toEqual([['jX', null], ['s', '0.75em'], ['I', null]]);
  });
  it('중괄호는 여러 글자를 내린다', () => {
    const svg = draw('P_{c2} : P_o');
    expect(svg.textContent).toBe('Pc2 : Po');
    expect(spans(svg).filter((n) => n.hasAttribute('font-size')).map((n) => n.textContent)).toEqual(['c2', 'o']);
  });
  it('내린 만큼 되돌린다', () => {
    const drop = spans(draw('R_L + jX_L = 0')).reduce((y, n) => y + parseFloat(n.getAttribute('dy') ?? '0') * (n.hasAttribute('font-size') ? 0.75 : 1), 0);
    expect(drop).toBeCloseTo(0, 9);
  });
  it('아래첨자가 없으면 글자 그대로 둔다', () => {
    expect(svgSub('θ₁ = 30°')).toBe('θ₁ = 30°');
    expect(htmlSub('I₀ = 2')).toBe('I₀ = 2');
  });
  it('HTML 은 sub 로 바꾼다', () => {
    const { container } = render(<p>{htmlSub('R_L = R 에서 P_{max}')}</p>);
    expect(container.innerHTML).toBe('<p>R<sub>L</sub> = R 에서 P<sub>max</sub></p>');
  });
});

describe('글자 배치 검사와 아래첨자', () => {
  it('아래첨자는 0.75배 폭으로 재고, 아래로 더 내려온다', () => {
    const [box] = textBoxes(draw('P_{max}'));
    expect(box.x1 - box.x0).toBeCloseTo(textWidth('P', 12) + textWidth('max', 9), 9);
    expect(box.y1).toBeCloseTo(20 + 0.35 * 12, 9);
  });
  it('svgSub 로 만든 글자는 문제가 없고, 날것의 _ 와 글자 아래첨자는 걸린다', () => {
    expect(textProblems(draw('R_L = 1.00R'))).toEqual([]);
    const raw = (t: string) => textProblems(render(<svg viewBox="0 0 200 40"><text x={10} y={20}>{t}</text></svg>).container.querySelector('svg')!);
    expect(raw('R_L')).toHaveLength(1);
    expect(raw('s\u2098')).toHaveLength(1);
  });
});
