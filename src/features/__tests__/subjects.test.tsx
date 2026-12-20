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

  it('내용 없는 과목은 빈 상태 안내', () => {
    renderApp('/subjects/pw');
    expect(screen.getByRole('heading', { name: '전력공학' })).toBeInTheDocument();
    expect(screen.getByText(/준비 중/)).toBeInTheDocument();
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

  it('없는 개념은 찾을 수 없음', () => {
    renderApp('/concepts/zz');
    expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
  });
});
