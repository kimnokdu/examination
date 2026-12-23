import { fireEvent, render } from '@testing-library/react';
import { Visual } from '../Visual';
import { lineProblems } from './textBoxes';
import type { VisualSpec } from '../../content/types';

/** 첫 슬라이더를 values 로 옮기며 선이 지나가는 글자를 모은다 */
export function sweep(spec: VisualSpec, values: number[]): string[] {
  const { container, unmount } = render(<Visual spec={spec} />);
  const slider = container.querySelector('input[type="range"]')!;
  const out = values.flatMap((v) => {
    fireEvent.change(slider, { target: { value: String(v) } });
    return lineProblems(container.querySelector('svg')!).map((p) => `[${v}] ${p}`);
  });
  unmount();
  return out;
}

export const steps = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => Number((from + i * step).toFixed(2)));

/** 슬라이더가 설 수 있는 값. 13개보다 많으면 처음부터 끝까지 고르게 13개만 */
export function stops({ min, max, step }: HTMLInputElement): number[] {
  const all = steps(Number(min), Number(max), Number(step));
  return all.length <= 13 ? all : Array.from({ length: 13 }, (_, k) => all[Math.round((k * (all.length - 1)) / 12)]);
}
