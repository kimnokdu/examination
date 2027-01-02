import { createElement } from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { best, fieldOfWire, half, idle, inward, pulsating, ringFront, shade, shadeSum, shadeWaves, sides, startAt, startField, startRatio, torques, turnDir, type Start } from './single-phase.math';
import TwoTorques from './two-torques';

const TAU = Math.PI * 2;
const around = Array.from({ length: 12 }, (_, i) => (i * TAU) / 12);
const cross = (a: { x: number; y: number }, b: { x: number; y: number }) => a.x * b.y - a.y * b.x;

describe('두 회전자계', () => {
  it('반 크기 둘을 더하면 교번자계다', () => {
    for (const wt of around) {
      const [f, b, p] = [half(wt, 1), half(wt, -1), pulsating(wt)];
      expect(f.x + b.x).toBeCloseTo(p.x); expect(f.y + b.y).toBeCloseTo(0);
      expect(Math.hypot(f.x, f.y)).toBeCloseTo(0.5);
      expect(Math.sign(cross(f, half(wt + 0.1, 1)))).toBe(1);
      expect(Math.sign(cross(b, half(wt + 0.1, -1)))).toBe(-1);
    }
  });
  it('위의 도선에서 앞으로 나오는 전류는 오른쪽 자계를 만든다', () => {
    expect(fieldOfWire(1, { x: 0, y: 1 }).x).toBe(1);
    expect(fieldOfWire(-1, { x: 0, y: -1 }).x).toBe(1);
  });
  it('시계 반대쪽의 힘은 r × F 가 앞쪽(+z)이다', () => {
    for (const a of around) for (const d of [1, -1] as const) expect(cross({ x: Math.cos(a), y: Math.sin(a) }, turnDir(a, d))).toBeCloseTo(d);
  });
});
describe('두 토크의 합', () => {
  it('멈춰 있으면 0이고, 미는 쪽으로 커진다', () => {
    for (const k of [1, 2, 4]) expect(torques(0, k).net).toBeCloseTo(0);
    // 본문: 어느 쪽으로든 조금 돌려 주면 그쪽으로 토크가 생긴다(그림의 세 저항)
    for (const k of [1, 3, 8]) for (const d of [1, -1]) expect(Math.sign(torques(0.05 * d, k).net)).toBe(d);
    for (const n of [0.1, 0.5, 0.9]) { expect(torques(n).net).toBeGreaterThan(0); expect(torques(-n).net).toBeCloseTo(-torques(n).net); }
  });
  it('동기속도에 이르지 못하고, 2차 저항을 키우면 최대 토크가 준다', () => {
    expect(torques(1).net).toBeLessThan(0);
    expect(idle(1)).toBeGreaterThan(0.95); expect(idle(1)).toBeLessThan(1);
    expect(best(2).T).toBeLessThan(0.9 * best(1).T);
    expect(best(4).T).toBeLessThan(best(2).T);
  });
  it('2차 저항이 아주 크면 도는 쪽의 토크가 없다', () => {
    for (let n = 0.05; n < 1; n += 0.05) expect(torques(n, 30).net).toBeLessThan(0);
  });
});
describe('정방향은 회전자가 도는 쪽의 자계다', () => {
  afterEach(cleanup);
  it('어느 쪽으로 돌아도 정방향의 슬립은 1보다 작고 역방향은 2 − s 다', () => {
    for (const n of [0.05, 0.6, 0.95]) for (const d of [1, -1]) {
      const q = sides(n * d)!;
      expect(q.fwd).toBe(d > 0 ? '+' : '−'); expect(q.back).toBe(d > 0 ? '−' : '+');
      expect(q.s).toBeCloseTo(1 - n); expect(q.sb).toBeCloseTo(2 - q.s);
    }
    expect(sides(0)).toBeNull();
  });
  it('그림의 막대를 양쪽으로 밀면 이름과 슬립이 함께 따라간다', () => {
    const { container: c } = render(createElement(MemoryRouter, null, createElement(TwoTorques)));
    const bar = c.querySelector<HTMLInputElement>('input[type=range]')!;
    const at = (n: number) => { fireEvent.change(bar, { target: { value: String(n) } }); return c.querySelector('[aria-live]')!.textContent!; };
    expect(at(0.95)).toContain('정방향(+쪽 자계) 슬립 0.05, 역방향(−쪽 자계) 슬립 1.95');
    expect(at(-0.95)).toContain('정방향(−쪽 자계) 슬립 0.05, 역방향(+쪽 자계) 슬립 1.95');
    expect(at(-0.6)).toContain('정방향(−쪽 자계) 슬립 0.40, 역방향(+쪽 자계) 슬립 1.60');
    expect(at(0)).not.toMatch(/정방향|역방향/);
    // 색 풀이는 곡선에 붙은 이름이라 도는 쪽을 말하지 않는다
    expect(c.querySelector('.legend-row')!.textContent).not.toMatch(/정방향|역방향/);
  });
});
describe('보조권선 기동', () => {
  it('콘덴서가 90° 를 맞추고 토크를 키운다', () => {
    expect(startAt('split').lead).toBeCloseTo(30.5, 1);
    expect(startAt('cap').lead).toBeCloseTo(90, 5);
    expect(startRatio('cap')).toBeGreaterThan(1.5);
    expect(startRatio('run')).toBeLessThan(0.5);
  });
  it('자계는 전류가 앞선 보조권선의 축에서 주권선의 축으로 돈다', () => {
    for (const k of ['split', 'cap', 'run'] as Start[]) for (const flip of [false, true]) for (const wt of around) {
      expect(Math.sign(cross(startField(k, wt, flip), startField(k, wt + 0.05, flip)))).toBe(flip ? -1 : 1);
      // 도는 빠르기(면적 속도)는 기동토크에 비례한다
      expect(Math.abs(cross(startField(k, wt, flip), startField(k, wt + Math.PI / 2, flip)))).toBeCloseTo(startAt(k).torque);
    }
  });
});
describe('셰이딩 코일', () => {
  it('감은 쪽의 자속이 작고 늦다', () => {
    const top = (f: 'open' | 'shaded') => { let [w, m] = [0, -1]; for (let i = 0; i < 3600; i++) { const v = shade((i * TAU) / 3600)[f]; if (v > m) [w, m] = [(i * 360) / 3600, v]; } return { w, m }; };
    expect(top('open')).toEqual({ w: 0, m: 1 });
    expect(top('shaded').w).toBeCloseTo(45); expect(top('shaded').m).toBeCloseTo(Math.SQRT1_2);
  });
  it('코일의 전류는 감은 쪽 자속의 변화를 막는다', () => {
    // i ∝ −dφs/dt
    for (const wt of around) { const d = (shade(wt + 1e-4).shaded - shade(wt - 1e-4).shaded) / 2e-4; expect(shade(wt).ring).toBeCloseTo(-d, 4); }
  });
  it('감지 않은 쪽에서 감은 쪽(시계 반대)으로 도는 성분이 더 크다. 코일이 없으면 같다', () => {
    const w = shadeWaves(); expect(w.ccw).toBeGreaterThan(1.2 * w.cw);
    const z = shadeWaves(0); expect(z.ccw).toBeCloseTo(z.cw);
  });
  it('코일 전류는 감은 쪽 자속에 오른나사다', () => {
    // 고리의 가운데가 원점, 앞쪽 토막이 (0,0,1)에 있고 전류는 d 쪽. 그 토막이 원점에 만드는 자계 d × (−z) 가 자속의 + 방향이어야 한다
    for (const a of [0.6, 0.6 + Math.PI]) { const n = inward(a), d = ringFront(n); expect(-d.y).toBeCloseTo(n.x); expect(d.x).toBeCloseTo(n.y); }
  });
  it('합성 자계는 언제나 시계 반대, 곧 감지 않은 쪽에서 감은 쪽으로 돈다', () => {
    for (const wt of around) expect(cross(shadeSum(wt), shadeSum(wt + 0.05))).toBeGreaterThan(0);
  });
});
