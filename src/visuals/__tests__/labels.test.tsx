import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Visual } from '../Visual';
import type { VisualSpec } from '../../content/types';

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
});
