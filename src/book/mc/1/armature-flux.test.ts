import { fireEvent, render } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { Vector3 } from 'three';
import { expect, it, vi } from 'vitest';
import type { StageProps } from '../../../stage/Stage';
import { makeKit, readPalette } from '../../../stage/kit';
import ArmatureFlux from './armature-flux';
import makeScene from './armature-flux.scene';
import type { ReactionParams } from './armature-reaction.math';

const got = vi.hoisted(() => ({ params: null as unknown }));
vi.mock('../../../stage/Stage', () => ({ Stage: (p: StageProps<unknown>) => { got.params = p.params; return null; } }));

it('중성축은 3D의 위쪽과 그래프에서 같은 쪽으로 옮겨 간다: 발전기는 왼쪽(도는 쪽), 전동기는 오른쪽', () => {
  const { container: c } = render(createElement(MemoryRouter, null, createElement(ArmatureFlux)));
  const scene = makeScene(makeKit(readPalette(document.body)));
  const axis = scene.object.getObjectByName('neutral')!;
  const next = () => fireEvent.click(c.querySelector('.guide .next')!);
  const moved = () => {
    scene.update(0, got.params as ReactionParams);
    scene.object.updateMatrixWorld(true);
    const top = axis.localToWorld(new Vector3(0, 1, 0)).x;
    const x = (name: string) => Number(c.querySelector(`[data-line=${name}]`)!.getAttribute('x1'));
    return [top, x('neutral') - x('middle')];
  };
  next(); next();
  const [g3, g2] = moved();
  expect(g3).toBeLessThan(-0.2); expect(g2).toBeLessThan(-8);
  next();
  const [m3, m2] = moved();
  expect(m3).toBeGreaterThan(0.2); expect(m2).toBeGreaterThan(8);
  // 그래프의 극도 3D처럼 N이 왼쪽이다
  const at = (name: string) => Number([...c.querySelectorAll('text')].find((t) => t.textContent === name)!.getAttribute('x'));
  expect(at('N극')).toBeLessThan(at('S극'));
});
