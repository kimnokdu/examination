import { fireEvent, render } from '@testing-library/react';
import { Visual } from '../Visual';
import { dotProblems, lineProblems } from './textBoxes';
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

/** 슬라이더가 설 수 있는 값. 13개보다 많으면 고르게 13개와, 그림이 크게 달라지는 양 끝의 이웃 눈금만 */
export function stops({ min, max, step }: HTMLInputElement): number[] {
  const all = steps(Number(min), Number(max), Number(step));
  const last = all.length - 1;
  const picked = new Set([1, 2, 3, last - 1, ...Array.from({ length: 13 }, (_, k) => Math.round((k * last) / 12))]);
  return last < 13 ? all : all.filter((_, i) => picked.has(i));
}

/** 버튼을 누르지 않은 상태와 하나씩 누른 상태마다, 슬라이더 전체 범위를 옮기며 선이 지나가는 글자를 모은다.
 * 슬라이더가 둘이면 하나를 처음·가운데·끝에 두고 다른 하나를 움직인다. */
export function sweepAll(spec: VisualSpec): string[] {
  const out = new Set<string>();
  const first = render(<Visual spec={spec} />);
  const buttons = first.container.querySelectorAll('button').length;
  first.unmount();
  for (let b = 0; b <= buttons; b++) {
    const { container, unmount } = render(<Visual spec={spec} />);
    if (b > 0) fireEvent.click(container.querySelectorAll('button')[b - 1]);
    const look = (where: string) => {
      const svg = container.querySelector('svg')!;
      for (const p of [...lineProblems(svg), ...dotProblems(svg)]) out.add(`[버튼 ${b} ${where}] ${p}`);
    };
    const inputs = [...container.querySelectorAll<HTMLInputElement>('input[type=range]')];
    const set = (i: HTMLInputElement, v: number) => fireEvent.change(i, { target: { value: String(v) } });
    look('');
    for (const moving of inputs) {
      const others = inputs.filter((i) => i !== moving);
      const held = others.length ? [0, 0.5, 1] : [0];
      for (const at of held) {
        for (const o of others) { const v = stops(o); set(o, v[Math.round(at * (v.length - 1))]); }
        for (const v of stops(moving)) { set(moving, v); look(`${moving.value}${others.length ? ` / ${others[0].value}` : ''}`); }
      }
    }
    unmount();
  }
  return [...out];
}
