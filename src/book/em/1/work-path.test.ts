import { fireEvent, render } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { edgeProblems, lineProblems } from '../../../visuals/__tests__/textBoxes';
import WorkPath from './work-path';

/** 네 단계마다 시간 막대를 2% 씩 옮긴다. 함께 쓰는 검사는 여섯 때만 보는데, 화살표는 그 사이에서 가장 길다 */
function sweep(look: (svg: Element, where: string, figure: Element) => void) {
  const { container } = render(createElement(MemoryRouter, null, createElement(WorkPath)));
  for (let step = 1; step <= 4; step++) {
    for (let i = 0; i <= 50; i++) {
      fireEvent.change(container.querySelector('.timebar input')!, { target: { value: String(i / 50) } });
      look(container.querySelector('svg.viz-svg')!, `${step}단계 ${i / 50}`, container);
    }
    fireEvent.click(container.querySelector('.guide .next')!);
  }
}

it('힘 화살표는 어느 길, 어느 때에도 그림 안에 있고 이름을 지나지 않는다', () => {
  const found: string[] = [];
  sweep((svg, where) => found.push(...[...edgeProblems(svg), ...lineProblems(svg)].map((p) => `${where}: ${p}`)));
  expect(found).toEqual([]);
});
it('힘 화살표의 길이는 3 m 에서 0.75 m 까지 힘에 비례한다', () => {
  const seen: number[] = [];
  sweep((svg, where, figure) => {
    const r = Number(/Q까지 ([\d.]+) m/.exec(figure.textContent!)![1]);
    const head = svg.querySelector('polygon[fill="var(--force)"]')!;
    const [tip, base] = head.getAttribute('points')!.split(' ').map((p) => Number(p.split(',')[0]));
    const tail = Number(head.parentElement!.querySelector('line')?.getAttribute('x1') ?? base);
    seen.push(r);
    const perNewton = ((tip - tail) * r * r) / 9;
    expect(Math.abs(perNewton / 5.4 - 1), where).toBeLessThan(0.02); // 화면의 거리를 0.01 m 까지만 적으므로 그만큼은 어긋난다
  });
  expect([Math.min(...seen), Math.max(...seen)]).toEqual([0.75, 3]);
});
