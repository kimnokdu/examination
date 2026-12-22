import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Visual } from '../Visual';
import { visualRegistry } from '../registry';
import { averageDc, plottedAverage, rectifiedSample, type RectifierKind } from '../math/rectifier';

describe('정류 평균선 = 그려진 파형의 실제 평균', () => {
  const kinds: RectifierKind[] = ['half', 'full', 'threeHalf', 'threeFull'];
  it.each(kinds.flatMap((k) => [0, 30, 60].map((a) => [k, a] as const)))('%s α=%i°', (kind, alpha) => {
    const single = kind === 'half' || kind === 'full';
    const n = 24000;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += rectifiedSample(kind, ((i + 0.5) / n) * 4 * Math.PI, single ? alpha : 0);
    const mean = sum / n;
    expect(Math.abs(plottedAverage(kind, alpha) - mean) / mean).toBeLessThan(0.01);
  });
  it('averageDc 자체는 그대로', () => {
    expect(averageDc('threeFull', 200, 60)).toBeCloseTo(135, 6);
  });
});

describe('Bode 1차 눈금', () => {
  it('T 슬라이더 이동 후에도 눈금 라벨에 /T 없음, 절점 라벨은 있음', () => {
    const { container } = render(<Visual spec={{ type: 'bode', props: { model: 'firstOrder', T: 0.1 } }} />);
    fireEvent.change(container.querySelector('input[type=range]')!, { target: { value: '0.5' } });
    const texts = [...container.querySelectorAll('svg text')].map((t) => t.textContent ?? '');
    expect(texts.filter((t) => t.includes('/T') && t !== 'ω=1/T')).toEqual([]);
    expect(texts).toContain('ω=1/T');
  });
});

describe('Visual 오류 경계', () => {
  const original = visualRegistry.electricField;
  afterEach(() => { visualRegistry.electricField = original; });
  it('예외가 나면 한국어 대체 문구, props가 바뀌면 복구', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    visualRegistry.electricField = ({ boom }: { boom?: boolean }) => {
      if (boom) throw new Error('x');
      return <svg data-testid="ok" />;
    };
    const { container, rerender } = render(
      <><p>다른 내용</p><Visual spec={{ type: 'electricField', props: { boom: true } }} /></>,
    );
    expect(container.textContent).toContain('도해를 표시할 수 없습니다.');
    expect(container.textContent).toContain('다른 내용');
    rerender(<><p>다른 내용</p><Visual spec={{ type: 'electricField', props: { boom: false } }} /></>);
    expect(container.querySelector('[data-testid=ok]')).not.toBeNull();
    spy.mockRestore();
  });
});

describe('접지 도해 TT 설명', () => {
  it('전원에서 오는 PE 가 없다고 쓴다', () => {
    const { container } = render(<Visual spec={{ type: 'grounding', props: { system: 'TT' } }} />);
    expect(container.textContent).toContain('전원에서 오는 PE 없음');
    expect(container.textContent).not.toContain('PE선 없음');
  });
});
