import { describe, it, expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { getQuestion } from '../../content';
import { Visual } from '../Visual';
import type { VisualSpec } from '../../content/types';

/** 그림에 쓰인 글(설명 줄 포함)과, 단계의 바꿀 값을 얹은 그림의 글 */
const read = (spec: VisualSpec, override?: Record<string, unknown>) => {
  const { container, unmount } = render(<Visual spec={spec} override={override} />);
  const text = container.textContent!;
  unmount();
  return text;
};
const stepText = (id: string, step: number) => {
  const q = getQuestion(id)!;
  return read(q.visual!, q.steps[step].highlight);
};

describe('그림이 문제의 답을 그대로 보여 준다', () => {
  it.each<[string, number, RegExp]>([
    ['em-q02', 1, /360 V\/m/],
    ['em-q03', 2, /V 일정/],
    ['em-q05', 1, /½QV = 0\.01 J/],
    ['pw-q02', 0, /등가 반지름/],
    ['pw-q10', 1, /지락전류 = 0/],
    ['mc-q05', 1, /= 0\.80 pu/],
    ['mc-q08', 2, /ε = 3\.4%/],
    ['mc-q09', 1, /= 0\.50/],
    ['mc-q11', 1, /병렬 불가/],
  ])('%s 단계 %i', (id, step, shown) => expect(stepText(id, step)).toMatch(shown));
});

describe('조작에 따라 바뀌는 그림', () => {
  it('복도체: 소도체를 늘리면 L 은 1배 아래로, 나머지는 1배 위로 간다', () => {
    const text = read({ type: 'bundledConductor', props: { n: 4 } });
    const [L, C, corona, power] = [...text.matchAll(/(\d\.\d\d)배/g)].map((m) => Number(m[1]));
    expect(L).toBeLessThan(1);
    for (const v of [C, corona, power]) expect(v).toBeGreaterThan(1);
  });

  it('소호리액터: L 이 공진값보다 작으면 과보상, 크면 부족보상', () => {
    expect(read({ type: 'petersenCoil', props: { ratio: 0.5 } })).toMatch(/지락전류 1\.00·IC 가 남는다 \(과보상\)/);
    expect(read({ type: 'petersenCoil', props: { ratio: 3 } })).toMatch(/지락전류 0\.67·IC 가 남는다 \(부족보상\)/);
  });

  it('전압변동률: 진상으로 바꾸면 q sinθ 의 부호가 뒤집힌다', () => {
    const { container, getByRole } = render(<Visual spec={{ type: 'voltageRegulation', props: { p: 2, q: 3, pf: 0.8 } }} />);
    expect(container.textContent).toContain('q sinθ = 1.8%');
    fireEvent.click(getByRole('button', { name: '진상(용량성)' }));
    expect(container.textContent).toContain('q sinθ = −1.8%');
    expect(container.textContent).toContain('ε = −0.2%');
  });

  it('최대효율: 축과 정격은 변압기마다 다르고, 최대가 되는 부하율에만 (최대)를 붙인다', () => {
    const other = { type: 'maxEfficiency' as const, props: { iron: 400, copper: 1600, rated: 30000, m: 0.5 } };
    expect(read(other)).toMatch(/정격 30 kVA.*효율 94\.94% \(최대\)/s);
    expect(read(other, { m: 1 })).not.toContain('(최대)');
  });

  it('병렬운전: 표의 ○ 와 판정이 같다', () => {
    const verdict = (a: string, b: string) => read({ type: 'parallelBank', props: { a, b } });
    for (const [a, b] of [['Δ-Δ', 'Y-Y'], ['Δ-Y', 'Y-Δ'], ['Y-Y', 'Y-Y']]) expect(verdict(a, b)).toContain('차전압 ΔV = 0병렬운전 가능');
    for (const [a, b] of [['Δ-Δ', 'Δ-Y'], ['Y-Y', 'Y-Δ']]) expect(verdict(a, b)).toContain('전압의 52%순환전류가 흘러 병렬 불가');
  });
});
