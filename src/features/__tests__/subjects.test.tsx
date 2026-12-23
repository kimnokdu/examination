import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { progressStore } from '../../store/progressStore';
import { getConcept, questionsByConcept } from '../../content';

describe('과목·개념', () => {
  it('과목 목록 5개', () => {
    renderApp('/subjects');
    for (const n of ['전기자기학', '전력공학', '전기기기', '회로이론 및 제어공학', '전기설비기술기준']) {
      expect(screen.getByRole('link', { name: new RegExp(n) })).toBeInTheDocument();
    }
  });

  it('과목 상세: 단원과 개념 링크', () => {
    renderApp('/subjects/em');
    expect(screen.getByRole('heading', { name: '전기자기학' })).toBeInTheDocument();
    expect(screen.getByText('정전계')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /쿨롱·가우스 법칙과 전계/ })).toHaveAttribute('href', '/concepts/em-gauss');
  });

  it('기술기준만 기준 시점 안내를 보여 준다', () => {
    const { unmount } = renderApp('/subjects/kec');
    expect(screen.getByText('2026년 1월 5일 시행 KEC 원문과 대조한 값이에요. 시험 전에 이후 개정이 있는지 확인하세요.')).toBeInTheDocument();
    unmount();
    renderApp('/subjects/em');
    expect(screen.queryByText(/KEC 원문과 대조한 값/)).not.toBeInTheDocument();
  });

  it('없는 과목은 찾을 수 없음', () => {
    renderApp('/subjects/zz');
    expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
  });

  it('개념 카드: 공식·포인트·함정·문제 풀기, 마지막 개념 기록', () => {
    const c = getConcept('em-gauss')!;
    const { container } = renderApp('/concepts/em-gauss');
    expect(screen.getByRole('heading', { name: c.title })).toBeInTheDocument();
    expect(screen.getByLabelText('출제빈도 3/3')).toBeInTheDocument();
    expect(screen.getByText('🎯 시험 포인트')).toBeInTheDocument();
    expect(screen.getByText('⚠️ 함정')).toBeInTheDocument();
    expect(container.querySelectorAll('.formula').length).toBe(c.formulas.length);
    expect(container.querySelector('svg.viz-svg')).not.toBeNull();
    const n = questionsByConcept('em-gauss').length;
    expect(screen.getByRole('link', { name: `이 개념 문제 풀기 (${n}문항)` })).toHaveAttribute('href', '/quiz/run?src=concept&id=em-gauss');
    expect(progressStore.getState().progress.lastConceptId).toBe('em-gauss');
  });

  it('표의 짧은 칸은 줄을 바꾸지 않는다', () => {
    const { unmount } = renderApp('/concepts/kec-earthing-system');
    expect(screen.getAllByRole('cell', { name: 'TN-C-S' })[0]).toHaveClass('nowrap');
    const long = screen.getAllByRole('cell').find((c) => [...c.textContent!].length > 7)!;
    expect(long).not.toHaveClass('nowrap');
    unmount();
    const { container } = renderApp('/concepts/cc-transfer');
    const math = [...container.querySelectorAll('.table-wrap th, .table-wrap td')].filter((c) => c.querySelector('.katex'));
    expect(math.length).toBeGreaterThan(0);
    for (const cell of math) expect(cell).not.toHaveClass('nowrap');
  });

  it('없는 개념은 찾을 수 없음', () => {
    renderApp('/concepts/zz');
    expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
  });
});
