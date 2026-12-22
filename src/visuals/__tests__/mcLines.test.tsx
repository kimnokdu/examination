import { describe, it, expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { Visual } from '../Visual';
import { dotProblems, lineProblems, textBoxes } from './textBoxes';
import { steps } from './sweep';
import type { VisualSpec, VisualType } from '../../content/types';

/** 버튼을 누르지 않은 상태와 하나씩 누른 상태마다, 슬라이더 전체 범위를 옮기며 선이 지나가는 글자를 모은다.
 * 슬라이더가 둘이면 하나를 처음·가운데·끝에 두고 다른 하나를 움직인다. */
function sweepAll(spec: VisualSpec): string[] {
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
    const values = (i: HTMLInputElement) => steps(Number(i.min), Number(i.max), Number(i.step));
    const set = (i: HTMLInputElement, v: number) => fireEvent.change(i, { target: { value: String(v) } });
    look('');
    for (const moving of inputs) {
      const others = inputs.filter((i) => i !== moving);
      const held = others.length ? [0, 0.5, 1] : [0];
      for (const at of held) {
        for (const o of others) { const v = values(o); set(o, v[Math.round(at * (v.length - 1))]); }
        for (const v of values(moving)) { set(moving, v); look(`${moving.value}${others.length ? ` / ${others[0].value}` : ''}`); }
      }
    }
    unmount();
  }
  return [...out];
}

const FIGURES: [VisualType, Record<string, unknown>, string[]][] = [
  ['windingPaths', {}, ['paths', 'E']],
  ['torqueSpeed', {}, ['curve', 'point', 'unit']],
  ['speedLoad', {}, ['series', 'shunt', 'danger']],
  ['syncPoles', {}, ['poles', 'cycles', 'speed']],
  ['shortCircuitRatio', {}, ['zs', 'regulation', 'pmax']],
  ['openDelta', {}, ['V', 'delta', 'sum2']],
  ['inductionPower', {}, ['P2', 'Pc2', 'Po']],
  ['converterMap', {}, ['converter', 'inverter', 'chopper', 'cyclo']],
  ['torqueSlip', {}, ['tmax', 'start', 'operating', 'shift']],
  ...['half', 'full', 'threeHalf', 'threeFull'].map((rectifier): [VisualType, Record<string, unknown>, string[]] => (
    ['waveform', { mode: 'rectifier', rectifier, E: 200 }, ['output', 'average', 'alpha']])),
  ['waveform', { mode: 'phase' }, ['rms', 'phase']],
];

describe('전기기기 도해: 선이 지나가거나 점이 가리는 글자가 없다', () => {
  it('점선이 글자를 지나면 잡고, 비켜 있으면 넘어간다', () => {
    const hits = (y: number) => {
      const { container, unmount } = render(
        <svg viewBox="0 0 100 50"><text x={10} y={20}>전압</text><line x1={0} y1={y} x2={100} y2={y} strokeDasharray="4 3" /></svg>,
      );
      const out = lineProblems(container.querySelector('svg')!);
      unmount();
      return out.length;
    };
    expect([hits(16), hits(30)]).toEqual([1, 0]);
  });

  it('점이 글자를 덮으면 잡고, 비켜 있으면 넘어간다', () => {
    const hits = (cx: number) => {
      const { container, unmount } = render(
        <svg viewBox="0 0 100 50"><text x={10} y={20}>전압</text><circle cx={cx} cy={16} r={5} fill="red" /></svg>,
      );
      const out = dotProblems(container.querySelector('svg')!);
      unmount();
      return out;
    };
    expect([hits(20), hits(60)]).toEqual([['점이 가림: 전압'], []]);
  });

  it.each([0.05, 0.2, 0.3, 0.6, 0.8, 1])('토크 곡선 r₂ = %s: 토크 이름은 세로축 왼쪽, 운전점은 가로축 아래', (r2) => {
    const problems: string[] = [];
    for (const slip of [0, 0.05, 0.34, 0.6, 0.93, 1]) {
      const { container, unmount } = render(<Visual spec={{ type: 'torqueSlip', props: { r2, slip } }} />);
      const svg = container.querySelector('svg')!;
      const axes = [...svg.querySelectorAll('line[stroke="var(--line)"]')];
      const at = (a: string, b: string) => Number(axes.find((l) => l.getAttribute(a) === l.getAttribute(b))!.getAttribute(a));
      const [axisX, axisY] = [at('x1', 'x2'), at('y1', 'y2')];
      const [, , vw, vh] = svg.getAttribute('viewBox')!.split(' ').map(Number);
      const boxes = textBoxes(svg);
      const box = (match: (t: string) => boolean, name: string) => {
        const b = boxes.find((x) => match(x.text));
        if (!b) problems.push(`s=${slip}: 글자 없음 ${name}`);
        else if (b.x0 < 0 || b.x1 > vw || b.y0 < 0 || b.y1 > vh) problems.push(`s=${slip}: 화면 밖 ${name}`);
        return b;
      };
      for (const name of ['Tmax', '기동토크']) {
        const b = box((t) => t === name, name);
        if (b && b.x1 > axisX) problems.push(`s=${slip}: 세로축 왼쪽이 아님 ${name}`);
      }
      const b = box((t) => t.startsWith('운전점 s = '), '운전점');
      if (b && b.y0 < axisY) problems.push(`s=${slip}: 가로축 아래가 아님 운전점`);
      unmount();
    }
    expect(problems).toEqual([]);
  });

  it.each(FIGURES)('%s %o', (type, props, keys) => {
    for (const focus of [[], keys]) expect(sweepAll({ type, props: { ...props, focus } }), `focus ${focus}`).toEqual([]);
  }, 60_000);
});
