import { describe, it, expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { Visual } from '../Visual';
import { lineProblems } from './textBoxes';
import type { VisualSpec } from '../../content/types';

/** 첫 슬라이더를 values 로 옮기며 선이 지나가는 글자를 모은다 */
function sweep(spec: VisualSpec, values: number[]): string[] {
  const { container, unmount } = render(<Visual spec={spec} />);
  const slider = container.querySelector('input[type="range"]')!;
  const out = values.flatMap((v) => {
    fireEvent.change(slider, { target: { value: String(v) } });
    return lineProblems(container.querySelector('svg')!).map((p) => `[${v}] ${p}`);
  });
  unmount();
  return out;
}

const steps = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => Number((from + i * step).toFixed(2)));

describe('전력공학 도해: 선이 글자를 지나가지 않는다', () => {
  it('전압강하: 모든 역률', () => expect(sweep({ type: 'lineDrop' }, steps(0.5, 1, 0.05))).toEqual([]));
  it('부하 곡선: 모든 시각 차', () => expect(sweep({ type: 'demandCurve' }, steps(0, 6, 0.1))).toEqual([]));
  it('피뢰기: "방전개시" 는 BIL 선에 걸리지 않는다', () => {
    const hits = sweep({ type: 'arrester' }, steps(0.3, 1.2, 0.05));
    expect(hits.filter((h) => h.endsWith('방전개시'))).toEqual([]);
  });
  it('송전전력: 꼭대기 부근의 상차각', () => {
    for (const x of [40, 45, 50, 55, 60, 70, 80, 90, 100]) expect(sweep({ type: 'powerAngle', props: { x } }, steps(30, 150, 5)), `X = ${x}`).toEqual([]);
  });
  it('수력: 모든 낙차 (Q 강조 포함)', () => {
    for (const focus of [[], ['Q']]) expect(sweep({ type: 'hydro', props: { focus } }, steps(20, 100, 5)), `focus ${focus}`).toEqual([]);
  });
  it('비율차동: 내부·외부고장 (강조 포함)', () => {
    for (const fault of ['internal', 'external']) {
      for (const focus of [[], ['ct', 'relay']]) {
        const { container, unmount } = render(<Visual spec={{ type: 'differentialRelay', props: { fault, focus } }} />);
        expect(lineProblems(container.querySelector('svg')!), `${fault} ${focus}`).toEqual([]);
        unmount();
      }
    }
  });
});
