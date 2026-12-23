import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Visual } from '../Visual';
import { textBoxes } from './textBoxes';
import { sweepAll } from './sweep';
import type { VisualType } from '../../content/types';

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
