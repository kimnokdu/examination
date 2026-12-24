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
  it('전기력선 수는 전하량에 비례하고, 화살촉은 언제나 양전하에서 음전하로 향한다', () => {
    const count = (props: object) => {
      const { container, unmount } = render(<Visual spec={{ type: 'electricField', props: { mode: 'pointCharges', ...props } }} />);
      const ends = [...container.querySelectorAll('polyline')].map((l) => l.getAttribute('points')!.split(' ').map((p) => p.split(',').map(Number)));
      const near = (i: number, x: number) => ends.filter((pts) => { const [px, py] = pts.at(i)!; return Math.hypot(px - x, py - 120) < 14; }).length;
      const out = { from1: near(0, 120), from2: near(0, 240), into2: near(-1, 240) };
      unmount();
      return out;
    };
    expect(count({ sign2: 1 })).toEqual({ from1: 16, from2: 16, into2: 0 });
    expect(count({ sign2: 1, ratio: 4 })).toEqual({ from1: 6, from2: 24, into2: 0 });
    expect(count({ sign2: -1 })).toEqual({ from1: 16, from2: 0, into2: 16 }); // 화면 밖으로 나간 선이 반대쪽에서 돌아온다
    expect(count({ sign2: -1, ratio: 4 })).toEqual({ from1: 8, from2: 0, into2: 24 });
  });
});

describe('평행판 도해의 강조', () => {
  it('강조해도 +(빨강)와 −(파랑) 판의 색은 그대로이고 두꺼워진다', () => {
    const plates = (focus: string[]) => {
      const { container, unmount } = render(<Visual spec={{ type: 'electricField', props: { mode: 'parallelPlate', focus } }} />);
      const out = [...container.querySelectorAll('svg rect')].map((r) => ({ fill: r.getAttribute('fill'), height: Number(r.getAttribute('height')) }));
      unmount();
      return out;
    };
    const [plain, focused] = [plates([]), plates(['plates'])];
    for (const p of [plain, focused]) expect(p.map((r) => r.fill)).toEqual(['var(--bad)', 'var(--accent)']);
    focused.forEach((r, i) => expect(r.height).toBeGreaterThan(plain[i].height));
  });
});

describe('최대전력 도해의 설명', () => {
  it('리액턴스가 남을 때의 백분율이 어느 X 에서의 값인지 적는다', () => {
    const { container } = render(<Visual spec={{ type: 'maxPower', props: { xl: 1 } }} />);
    expect(container.querySelector('figcaption')!.textContent).toContain('(X = R일 때)');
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
