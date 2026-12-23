import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { getConcept } from '../../../content';
import type { Concept } from '../../../content/types';
import ConceptVisual from '../ConceptVisual';

const one: Concept = { ...getConcept('em-gauss')!, visual: { type: 'torqueSlip' }, visualLabel: undefined, moreVisuals: undefined };
const two: Concept = { ...one, visualLabel: '토크', moreVisuals: [{ label: '전계', spec: { type: 'electricField', props: { mode: 'parallelPlate' } } }] };
const picture = () => screen.getByRole('img').getAttribute('aria-label');

describe('개념 카드의 그림', () => {
  it('한 장이면 고르는 버튼이 없다', () => {
    render(<ConceptVisual concept={one} />);
    expect(screen.queryByRole('group', { name: '그림 고르기' })).toBeNull();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('버튼을 누르면 그림이 바뀌고 다시 돌아온다', () => {
    render(<ConceptVisual concept={two} />);
    const first = picture();
    expect(screen.getByRole('button', { name: '토크' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '전계' }));
    expect(picture()).not.toBe(first);
    expect(screen.getByRole('button', { name: '전계' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '토크' }));
    expect(picture()).toBe(first);
  });

  it('그림이 없는 개념이면 아무것도 그리지 않는다', () => {
    const { container } = render(<ConceptVisual concept={{ ...one, visual: undefined }} />);
    expect(container).toBeEmptyDOMElement();
  });
});
