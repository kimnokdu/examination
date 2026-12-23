import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Visual } from '../Visual';
import { visualRegistry } from '../registry';
import { SMOKE_CASES } from './cases';

describe('도해 스모크', () => {
  it.each(SMOKE_CASES.map((s) => [JSON.stringify(s), s] as const))('%s', (_, spec) => {
    const { container } = render(<Visual spec={spec} override={{ focus: ['V', 'R', 'output', 'overshoot', 'gm', 'lines', 'equip', 'force', 'plates', 'image', 'field', 'r', 'emf', 'tmax', 'start', 'operating', 'shift', 'Z', 'Y', 'Vs', 'Vr', 'charging', 'pz', 'fault', 'N', 'PE', 'PEN', 'sourceEarth', 'localEarth', 'exposed', 'depth', 'road', 'rail', 'bridge', 'other', 'height', 'direct', 'duct'] }} />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });
});

describe('도해 SVG 수치 검증', () => {
  it.each(SMOKE_CASES.map((s) => [JSON.stringify(s), s] as const))('%s: 속성에 NaN/Infinity 없음 (슬라이더 양끝·버튼 조작 후에도)', (_, spec) => {
    const { container } = render(<Visual spec={spec} />);
    const bad = /NaN|Infinity|undefined/;
    expect(container.innerHTML).not.toMatch(bad);
    container.querySelectorAll('input[type=range]').forEach((el) => {
      const i = el as HTMLInputElement;
      for (const v of [i.min, i.max]) {
        fireEvent.change(i, { target: { value: v } });
        expect(container.innerHTML).not.toMatch(bad);
      }
    });
    container.querySelectorAll('button').forEach((b) => {
      fireEvent.click(b);
      expect(container.innerHTML).not.toMatch(bad);
    });
  });
});

describe('점전하 도해 sign2 속성', () => {
  it('sign2: 1 이면 같은 부호(반발력), 기본값은 흡인력', () => {
    const rep = render(<Visual spec={{ type: 'electricField', props: { mode: 'pointCharges', sign2: 1 } }} />);
    expect(rep.container.textContent).toContain('같은 부호: 반발력');
    const att = render(<Visual spec={{ type: 'electricField', props: { mode: 'pointCharges' } }} />);
    expect(att.container.textContent).toContain('다른 부호: 흡인력');
  });
});

describe('1선 지락 도해 fault 속성', () => {
  it('fault: true 이면 지락 화면(건전상 √3배)을, 기본값은 정상 화면을 보여준다', () => {
    const on = render(<Visual spec={{ type: 'phasor', props: { mode: 'groundFault', fault: true } }} />);
    expect(on.container.textContent).toContain('건전상(b, c)의 대지전압');
    const off = render(<Visual spec={{ type: 'phasor', props: { mode: 'groundFault' } }} />);
    expect(off.container.textContent).toContain('정상: 중성점 N = 대지 G');
  });
});

it('SMOKE_CASES 가 등록된 도해를 모두 덮는다', () => {
  expect([...new Set(SMOKE_CASES.map((c) => c.type))].sort()).toEqual(Object.keys(visualRegistry).sort());
});

/** 아래첨자를 풀어 쓴 기호. svgSub·htmlSub 로 쓰면 글자 조각이 나뉘어 걸리지 않는다 */
const FLAT = /(?<![A-Za-z])(V[sLrpmabcgRC]|V(ab|bc|ca)|I[acfLnpsg]|E[ads]|R[afL]|X[sLC]|Qc|Ps|Mp|Tmax|Imax|f0|jXsI)(?![A-Za-z0-9])|ω(n|gc|pc)|θ[12]/;
it('기호의 아래첨자를 풀어 쓰지 않는다', () => {
  const flat = new Set<string>();
  for (const spec of SMOKE_CASES) {
    const { container, unmount } = render(<Visual spec={spec} />);
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const { textContent, parentElement } = walker.currentNode;
      if (parentElement?.matches('sub, tspan[font-size="0.75em"]')) continue; // 이미 아래첨자다(I_{f0} 의 f0)
      if (FLAT.test(textContent ?? '')) flat.add(`${spec.type}: ${textContent}`);
    }
    unmount();
  }
  expect([...flat]).toEqual([]);
});
