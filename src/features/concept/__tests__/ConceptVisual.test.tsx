import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { getConcept } from '../../../content';
import type { Concept } from '../../../content/types';
import ConceptPage from '../ConceptPage';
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

  it('다른 개념으로 넘어가면 첫 그림부터 보여 준다', () => {
    render(
      <MemoryRouter initialEntries={['/concepts/cc-stability']}>
        <Link to="/concepts/cc-threephase">다음 개념</Link>
        <Routes><Route path="/concepts/:conceptId" element={<ConceptPage />} /></Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: '극의 위치' }));
    fireEvent.click(screen.getByRole('link', { name: '다음 개념' }));
    const tabs = within(screen.getByRole('group', { name: '그림 고르기' })).getAllByRole('button');
    expect(tabs.map((t) => t.getAttribute('aria-pressed'))).toEqual(['true', ...tabs.slice(1).map(() => 'false')]);
  });

  it('그림이 없는 개념이면 아무것도 그리지 않는다', () => {
    const { container } = render(<ConceptVisual concept={{ ...one, visual: undefined }} />);
    expect(container).toBeEmptyDOMElement();
  });
});
