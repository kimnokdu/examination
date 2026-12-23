import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { getConcept } from '../../content';
import { Visual } from '../Visual';
import type { VisualSpec } from '../../content/types';

const captionOf = (spec: VisualSpec) => render(<Visual spec={spec} />).container.querySelector('figcaption')!.textContent;
const textsOf = (spec: VisualSpec) => [...render(<Visual spec={spec} />).container.querySelectorAll('svg text')];

describe('도해 글자 배치 규칙', () => {
  it('위상차 도해: 축 이름을 따로 주면 Vm 기준선을 그리지 않는다', () => {
    const custom = textsOf({ type: 'waveform', props: { mode: 'phase', labels: ['E', 'H'] } }).map((t) => t.textContent);
    expect(custom).not.toContain('Vm');
    expect(custom).not.toContain('Vm/√2');
    const basic = textsOf({ type: 'waveform', props: { mode: 'phase' } }).map((t) => t.textContent);
    expect(basic).toContain('Vm');
    expect(basic).toContain('Vm/√2');
  });

  it.each([
    [0.5, 'end', 'start'],
    [10, 'start', 'end'],
  ])('보드선도 K=%s: ωgc 는 %s, ωpc 는 %s', (K, gc, pc) => {
    const texts = textsOf({ type: 'bode', props: { model: 'type1third', K } });
    const anchor = (label: string) => texts.find((t) => t.textContent === label)!.getAttribute('text-anchor');
    expect(anchor('ωgc')).toBe(gc);
    expect(anchor('ωpc')).toBe(pc);
  });

  it('보드선도: K = 1/T₁ + 1/T₂ = 3 이면 GM 0 dB, PM 0° 로 임계안정이다', () => {
    const at = (K: number) => captionOf({ type: 'bode', props: { model: 'type1third', K, T1: 1, T2: 0.5 } });
    expect(at(2.9)).toMatch(/→ 안정$/);
    expect(at(3)).toBe('GM = 0.0 dB · PM = 0° → 임계안정');
    expect(at(3.1)).toMatch(/→ 불안정$/);
  });

  it.each<[string, VisualSpec]>([
    ['전압강하 역률 0.95', { type: 'lineDrop', props: { pf: 0.95 } }],
    ['2전력계법 500 W, 550 W', { type: 'twoWattmeter', props: { w1: 500, w2: 550 } }],
  ])('%s: 각이 좁으면 θ 를 꼭짓점 왼쪽에 쓴다', (_, spec) => {
    const svg = render(<Visual spec={spec} />).container.querySelector('svg')!;
    const theta = [...svg.querySelectorAll('text')].find((t) => t.textContent === 'θ')!;
    const [, ox] = /^M(\S+)/.exec([...svg.querySelectorAll('path')].find((p) => /A(24|27) /.test(p.getAttribute('d')!))!.getAttribute('d')!)!;
    expect(Number(theta.getAttribute('x'))).toBeLessThan(Number(ox) - 24); // 호의 반지름만큼 왼쪽이 꼭짓점
  });

  it.each([0.5, 0.6, 0.8, 1, 2])('영상법 d = %s: 힘 화살표가 도체판을 넘지 않는다', (distance) => {
    const { container } = render(<Visual spec={{ type: 'electricField', props: { mode: 'image', distance } }} />);
    const plane = [...container.querySelectorAll('line')].find((l) => l.getAttribute('stroke-width') === '2.5')!;
    const heads = [...container.querySelectorAll('g[stroke="var(--ok)"] polygon')];
    expect(heads).toHaveLength(1);
    const tip = Number(heads[0].getAttribute('points')!.split(',')[0]);
    expect(tip).toBeGreaterThan(Number(plane.getAttribute('x1')));
  });

  it('안정도 카드의 그림마다 어떤 식의 그림인지 쓰여 있다', () => {
    const { visual, moreVisuals } = getConcept('cc-stability')!;
    const has = (spec: VisualSpec, text: string) => expect(textsOf(spec).map((t) => t.textContent)).toContain(text);
    has(visual!, 'GH(s) = K / [s(1 + s)(1 + 0.5s)]');
    has(moreVisuals![0].spec, 'G(s) = K / s');
    has(moreVisuals![1].spec, '특성방정식 s³ + 2s² + 3s + K = 0');
  });

  it('페란티 현상: 충전전류가 없으면 수전단 전압이 높다고 쓰지 않는다', () => {
    expect(captionOf({ type: 'transmissionLine', props: { mode: 'ferranti', charging: 0 } })).toBe('충전전류가 없으면 Vr = Vs');
  });
});
