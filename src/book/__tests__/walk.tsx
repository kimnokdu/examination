import type { ComponentType } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { stops } from '../../visuals/__tests__/sweep';

/** 시간 막대를 세워 볼 자리 */
const TIMES = [0, 0.11, 0.27, 0.5, 0.73, 0.9];

/**
 * 그림을 세워 놓고 나올 수 있는 모습을 차례로 look 에 보인다: 안내를 끝까지 넘기고, 단추를 하나씩 누르고,
 * 그때마다 시간 막대와 조작 막대를 처음부터 끝까지 옮긴다. 단추를 눌러 새로 나온 단추도 누른다.
 */
export function walk(Figure: ComponentType, look: (figure: HTMLElement, where: string) => void) {
  const set = (i: HTMLInputElement, v: number) => fireEvent.change(i, { target: { value: String(v) } });
  const sweep = (c: HTMLElement, where: string) => {
    look(c, where);
    const time = c.querySelector<HTMLInputElement>('.timebar input');
    if (time) for (const v of TIMES) { set(time, v); look(c, `${where}, 시간 ${v}`); }
    c.querySelectorAll<HTMLInputElement>('input[type=range]').forEach((input, k) => {
      if (input === time) return;
      const start = Number(input.value);
      for (const v of stops(input)) { set(input, v); look(c, `${where}, 막대 ${k + 1} = ${v}`); }
      set(input, start);
    });
  };
  const open = () => render(<MemoryRouter><Figure /></MemoryRouter>);
  const choices = (c: HTMLElement) => [...c.querySelectorAll<HTMLButtonElement>('button')].filter((b) => !b.closest('.guide, .timebar, figcaption, .stage'));

  const first = open();
  sweep(first.container, '처음');
  const names = choices(first.container).map((b) => b.textContent);
  for (let k = 2, next; (next = first.container.querySelector<HTMLButtonElement>('.guide .next')) && !next.disabled; k++) { fireEvent.click(next); sweep(first.container, `안내 ${k}`); }
  first.unmount();
  for (let b = 0; b < names.length; b++) {
    const { container, unmount } = open();
    const button = choices(container)[b];
    if (button.getAttribute('aria-pressed') !== 'true' && !button.disabled) {
      fireEvent.click(button);
      sweep(container, `단추 '${names[b]}'`);
      const fresh = choices(container).map((x) => x.textContent).filter((x) => !names.includes(x));
      for (const name of fresh) {
        const next = choices(container).find((x) => x.textContent === name);
        if (next) { fireEvent.click(next); sweep(container, `단추 '${names[b]}' 다음 '${name}'`); }
      }
    }
    unmount();
  }
}
