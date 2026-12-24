import { describe, it, expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { getQuestion } from '../../content';
import { Visual } from '../Visual';
import { sweepAll } from './sweep';
import { flatten } from './textBoxes';
import type { VisualSpec, VisualType } from '../../content/types';

/** 그림에 쓰인 글(설명 줄 포함)과, 단계의 바꿀 값을 얹은 그림의 글 */
const read = (spec: VisualSpec, override?: Record<string, unknown>) => {
  const { container, unmount } = render(<Visual spec={spec} override={override} />);
  const text = container.textContent!;
  unmount();
  return text;
};
const stepText = (id: string, step: number) => {
  const q = getQuestion(id)!;
  return read(q.visual!, q.steps[step].highlight);
};

describe('그림이 문제의 답을 그대로 보여 준다', () => {
  it.each<[string, number, RegExp]>([
    ['em-q02', 1, /360 V\/m/],
    ['em-q03', 1, /\(내부\): E = 0 · V = Q\/4πε₀a/],
    ['em-q05', 1, /½QV = 0\.01 J/],
    ['pw-q02', 1, /인덕턴스 L0\.73배/],
    ['pw-q10', 1, /지락전류 = 0/],
    ['mc-q05', 1, /Ks = If0 ÷ Ifs = 1\.25/],
    ['mc-q08', 2, /ε = 3\.4%/],
    ['mc-q09', 1, /= 0\.50/],
    ['mc-q11', 1, /병렬 불가/],
  ])('%s 단계 %i', (id, step, shown) => expect(stepText(id, step)).toMatch(shown));
});

/** 설명 줄을 뺀 그림만 */
const draw = (type: VisualType, props: Record<string, unknown> = {}) => {
  const { container, unmount } = render(<Visual spec={{ type, props }} />);
  const svg = container.querySelector('svg')!.cloneNode(true) as Element;
  unmount();
  return svg;
};
const words = (svg: Element) => [...svg.querySelectorAll('text')].map((t) => t.textContent!);
const num = (el: Element, attr: string) => Number(el.getAttribute(attr));

/** 눈금 글자 둘(글자, 값)로 정한 축. 사람이 그래프를 읽듯 눈금에 견주어 읽는다. 세로축의 글자는 눈금보다 4 아래에 있다 */
const axis = (svg: Element, along: 'x' | 'y', ...marks: [string, number][]) => {
  const [[pa, va], [pb, vb]] = marks.map(([label, value]) => {
    const t = [...svg.querySelectorAll('text')].find((e) => e.textContent === label && e.getAttribute('text-anchor') === (along === 'x' ? 'middle' : 'end'))!;
    return [along === 'x' ? num(t, 'x') : num(t, 'y') - 4, value];
  });
  return {
    at: (value: number) => pa + ((value - va) * (pb - pa)) / (vb - va),
    read: (pixel: number) => va + ((pixel - pa) * (vb - va)) / (pb - pa),
  };
};
/** 그 색으로 그린 곡선(가장 잘게 나눈 선)에서 가로 자리 x 의 세로 자리 */
const curve = (svg: Element, color: string) => {
  const [d] = [...svg.querySelectorAll(`path[stroke="${color}"]`)].map((p) => p.getAttribute('d')!).sort((a, b) => b.length - a.length);
  const parts = flatten(d);
  return (x: number) => {
    const [x1, y1, x2, y2] = parts.find(([a, , b]) => a !== b && Math.min(a, b) <= x && x <= Math.max(a, b))!;
    return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
  };
};
/** 그 색의 n 번째 화살표. 위쪽이 + */
const arrow = (svg: Element, color: string, n = 0) => {
  const g = [...svg.querySelectorAll(`g[stroke="${color}"]`)].filter((e) => e.querySelector(':scope > polygon'))[n];
  const [[x2, y2], a, b] = g.querySelector('polygon')!.getAttribute('points')!.split(' ').map((p) => p.split(',').map(Number));
  const line = g.querySelector('line');
  const [x1, y1] = line ? [num(line, 'x1'), num(line, 'y1')] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; // 짧은 막대 화살표는 촉뿐이다
  return { x1, x: x2 - x1, y: y1 - y2, len: Math.hypot(x2 - x1, y2 - y1) };
};

describe('그림 속의 선과 글자를 재면 계산과 같다', () => {
  it('선전하: 1 m 에서 360 V/m, 곡선은 1/r', () => {
    const svg = draw('lineCharge');
    expect(words(svg)).toContain('360 V/m');
    const [x, y] = [axis(svg, 'x', ['0', 0], ['4', 4]), axis(svg, 'y', ['0', 0], ['360', 360])];
    const E = curve(svg, 'var(--cc)');
    for (const r of [0.5, 1, 2, 4]) expect(y.read(E(x.at(r))) / (360 / r)).toBeCloseTo(1, 1.5);
  });

  it('도체구: E 는 안에서 0, 밖에서 1/r², V 는 안에서 일정, 밖에서 1/r', () => {
    const svg = draw('chargedSphere');
    const [x, y] = [axis(svg, 'x', ['a', 1], ['5a', 5]), axis(svg, 'y', ['0', 0], ['1', 1])];
    const [E, V] = ['var(--cc)', 'var(--warn)'].map((c) => curve(svg, c));
    for (const [r, e, v] of [[0.5, 0, 1], [2, 1 / 4, 1 / 2], [4, 1 / 16, 1 / 4]]) {
      expect(y.read(E(x.at(r)))).toBeCloseTo(e, 1.5);
      expect(y.read(V(x.at(r)))).toBeCloseTo(v, 1.5);
    }
  });

  it('콘덴서: 200 μC·100 V 까지의 넓이 ½QV = 0.01 J, 사각형은 그 두 배', () => {
    const svg = draw('capacitorEnergy');
    expect(words(svg)).toEqual(expect.arrayContaining(['색칠한 넓이 = ½QV = 0.01 J', '점선 사각형 = QV = 0.02 J (½ 을 빠뜨린 값)']));
    const [x, y] = [axis(svg, 'x', ['100', 100], ['300', 300]), axis(svg, 'y', ['50', 50], ['100', 100])];
    const dot = svg.querySelector('circle')!;
    expect([x.read(num(dot, 'cx')), y.read(num(dot, 'cy'))].map(Math.round)).toEqual([200, 100]);
    const V = curve(svg, 'var(--cc)');
    expect(y.read(V(x.at(100)))).toBeCloseTo(50, 0);
  });

  it.each<[number, string, number[]]>([
    [2, 're = √(r·s)', [7.7, 0.73, 1.35, 1.37, 1.37]],
    [3, 're = ³√(r·s²)', [13.4, 0.64, 1.54, 1.73, 1.56]],
    [4, 're = ⁴√(√2·r·s³)', [19.2, 0.58, 1.68, 2.05, 1.72]],
  ])('복도체 %i도체: 등가 반지름과 네 막대', (n, formula, [re, ...ratios]) => {
    const svg = draw('bundledConductor', { n });
    const all = words(svg).join('\n');
    expect(all).toContain(formula);
    expect(all).toContain(`= ${re} cm`);
    expect([...all.matchAll(/(\d\.\d\d)배/g)].map((m) => Number(m[1]))).toEqual(ratios);
    // 막대의 길이는 세로선까지를 1배로 읽는다
    const bars = [...svg.querySelectorAll('rect')];
    const one = num([...svg.querySelectorAll('line')].at(-1)!, 'x1') - num(bars[0], 'x');
    bars.forEach((b, i) => expect(num(b, 'width') / one).toBeCloseTo(ratios[i], 2));
    // 등가 반지름과 소도체의 간격(40 cm)은 같은 축척
    const [circle, a, b] = [...svg.querySelectorAll('circle')];
    const gap = Math.hypot(num(a, 'cx') - num(b, 'cx'), num(a, 'cy') - num(b, 'cy'));
    expect((40 * num(circle, 'r')) / gap).toBeCloseTo(re, 1);
  });

  it('소호리액터: I_L 은 I_C 의 반대 방향이고, 둘을 더한 것이 지락전류', () => {
    for (const [ratio, il] of [[0.5, 2], [2, 0.5]]) {
      const svg = draw('petersenCoil', { ratio });
      const [ic, coil, fault] = ['var(--cc)', 'var(--pw)', 'var(--bad)'].map((c) => arrow(svg, c));
      expect(coil.x / ic.x).toBeCloseTo(-il, 2);
      expect(coil.x1).toBeCloseTo(ic.x1 + ic.x, 1);
      expect(fault.x / ic.x).toBeCloseTo(1 - il, 2);
    }
  });

  it('포화곡선: I_f0 에서 정격전압, I_fs 에서 정격전류가 되고 두 막대의 비가 단락비', () => {
    const svg = draw('saturationCurve', { ks: 1.25 });
    const [ifs, if0] = [...svg.querySelectorAll('rect')].map((r) => num(r, 'width'));
    const x0 = num(svg.querySelector('rect')!, 'x');
    const level = (label: string) => num([...svg.querySelectorAll('text')].find((t) => t.textContent === label)!, 'y') - 4;
    expect(if0 / ifs).toBeCloseTo(1.25, 2);
    expect(curve(svg, 'var(--cc)')(x0 + if0)).toBeCloseTo(level('정격전압'), 0);
    expect(curve(svg, 'var(--pw)')(x0 + ifs)).toBeCloseTo(level('정격전류'), 0);
    expect(words(svg)).toEqual(expect.arrayContaining(['Ks = If0 ÷ Ifs = 1.25', 'Zs = 정격전압 ÷ 단락전류 = 1 ÷ 1.25 = 0.80 pu']));
  });

  it.each([[false, -1, 3.4], [true, 1, -0.2]])('전압변동률(진상 %s): p 는 전류 방향, q 는 그보다 90° 앞서고, 가로 길이의 합이 ε', (lead, side, eps) => {
    const svg = draw('voltageRegulation', { p: 2, q: 3, pf: 0.8, lead });
    const [p, q, e] = ['var(--warn)', 'var(--pw)', 'var(--ok)'].map((c) => arrow(svg, c));
    const unit = p.len / 2;
    expect(p.x / p.len).toBeCloseTo(0.8, 2);
    expect(Math.sign(p.y)).toBe(side);
    expect(q.len / unit).toBeCloseTo(3, 2);
    expect(p.x * q.x + p.y * q.y).toBeCloseTo(0, 0);
    expect(p.x * q.y - p.y * q.x).toBeGreaterThan(0);
    expect(e.x / unit).toBeCloseTo(eps, 2);
    expect((p.x + q.x) / unit).toBeCloseTo(eps, 2);
  });

  it('최대효율: 동손은 부하율의 제곱, 철손과 만나는 0.5 에서 효율이 가장 높다', () => {
    const svg = draw('maxEfficiency');
    const x = axis(svg, 'x', ['0', 0], ['1', 1]);
    const [watt, percent] = [axis(svg, 'y', ['0', 0], ['2,000', 2000]), axis(svg, 'y', ['98', 98], ['99', 99])];
    const [iron, copper, eta] = ['var(--warn)', 'var(--pw)', 'var(--cc)'].map((c) => curve(svg, c));
    for (const m of [0.25, 0.5, 1]) {
      expect(watt.read(copper(x.at(m))) / 2000).toBeCloseTo(m * m, 1.5);
      expect(watt.read(iron(x.at(m))) / 2000).toBeCloseTo(0.25, 1.5);
      expect(percent.read(eta(x.at(m)))).toBeCloseTo((100 * m * 150000) / (m * 150000 + 500 + m * m * 2000), 1.5);
    }
    for (const m of [0.4, 0.62]) expect(percent.read(eta(x.at(m)))).toBeLessThan(percent.read(eta(x.at(0.5))));
  });

  it('병렬운전 표: 두 결선에 든 Δ 가 짝수 개면 ○, 홀수 개면 ×', () => {
    const svg = draw('parallelBank');
    const names = (anchor: string) => [...svg.querySelectorAll(`text[text-anchor="${anchor}"]`)].filter((t) => /^[ΔY]-[ΔY]$/.test(t.textContent!));
    const circles = [...svg.querySelectorAll('circle')].map((c) => `${num(c, 'cx')},${num(c, 'cy')}`);
    const crosses = [...svg.querySelectorAll('path[stroke="var(--bad)"]')].map((p) => flatten(p.getAttribute('d')!)[0]).map(([x1, y1, x2, y2]) => `${(x1 + x2) / 2},${(y1 + y2) / 2}`);
    const cells = names('end').flatMap((row) => names('middle').map((col) => ({ pair: row.textContent! + col.textContent!, at: `${num(col, 'x')},${num(row, 'y') - 4}` })));
    expect(cells).toHaveLength(16);
    for (const { pair, at } of cells) {
      const even = pair.split('Δ').length % 2 === 1;
      expect([pair, circles.includes(at), crosses.includes(at)]).toEqual([pair, even, !even]);
    }
  });
});

describe('조작에 따라 바뀌는 그림', () => {
  it('복도체: 소도체를 늘리면 L 은 1배 아래로, 나머지는 1배 위로 간다', () => {
    const text = read({ type: 'bundledConductor', props: { n: 4 } });
    const [L, C, corona, power] = [...text.matchAll(/(\d\.\d\d)배/g)].map((m) => Number(m[1]));
    expect(L).toBeLessThan(1);
    for (const v of [C, corona, power]) expect(v).toBeGreaterThan(1);
  });

  it('소호리액터: L 이 공진값보다 작으면 과보상, 크면 부족보상', () => {
    expect(read({ type: 'petersenCoil', props: { ratio: 0.5 } })).toMatch(/지락전류 1\.00·IC 가 남는다 \(과보상\)/);
    expect(read({ type: 'petersenCoil', props: { ratio: 3 } })).toMatch(/지락전류 0\.67·IC 가 남는다 \(부족보상\)/);
  });

  it('전압변동률: 진상으로 바꾸면 q sinθ 의 부호가 뒤집힌다', () => {
    const { container, getByRole } = render(<Visual spec={{ type: 'voltageRegulation', props: { p: 2, q: 3, pf: 0.8 } }} />);
    expect(container.textContent).toContain('q sinθ = 1.8%');
    fireEvent.click(getByRole('button', { name: '진상(용량성)' }));
    expect(container.textContent).toContain('q sinθ = −1.8%');
    expect(container.textContent).toContain('ε = −0.2%');
  });

  it('최대효율: 축과 정격은 변압기마다 다르고, 최대가 되는 부하율에만 (최대)를 붙인다', () => {
    const other = { type: 'maxEfficiency' as const, props: { iron: 400, copper: 1600, rated: 30000, m: 0.5 } };
    expect(read(other)).toMatch(/정격 30 kVA.*효율 94\.94% \(최대\)/s);
    expect(read(other, { m: 1 })).not.toContain('(최대)');
  });

  it('병렬운전: 표의 ○ 와 판정이 같다', () => {
    const verdict = (a: string, b: string) => read({ type: 'parallelBank', props: { a, b } });
    for (const [a, b] of [['Δ-Δ', 'Y-Y'], ['Δ-Y', 'Y-Δ'], ['Y-Y', 'Y-Y']]) expect(verdict(a, b)).toContain('차전압 ΔV = 0병렬운전 가능');
    for (const [a, b] of [['Δ-Δ', 'Δ-Y'], ['Y-Y', 'Y-Δ']]) expect(verdict(a, b)).toContain('전압의 52%순환전류가 흘러 병렬 불가');
  });
});

describe('강조한 것은 제 색 그대로 굵고 커진다: 견주는 두 값이 섞이지 않고, 초록(맞다)과 빨강(틀리다·위험하다)의 뜻이 남는다', () => {
  it.each<[VisualType, Record<string, unknown>, string, string, string]>([
    ['lineCharge', {}, 'point', '360 V/m', 'var(--ok)'],
    ['chargedSphere', {}, 'E', 'E = 0', 'var(--cc)'],
    ['chargedSphere', {}, 'V', 'V 일정', 'var(--warn)'],
    ['bundledConductor', {}, 're', 're =', 'var(--warn)'],
    ['petersenCoil', {}, 'coil', 'IL', 'var(--pw)'],
    ['petersenCoil', {}, 'cap', 'IC', 'var(--cc)'],
    ['saturationCurve', {}, 'ks', 'Ks', 'var(--ok)'],
    ['saturationCurve', {}, 'zs', 'Zs', 'var(--warn)'],
    ['voltageRegulation', {}, 'p', 'p cosθ', 'var(--warn)'],
    ['voltageRegulation', {}, 'q', 'q sinθ', 'var(--pw)'],
    ['voltageRegulation', {}, 'eps', 'ε =', 'var(--ok)'],
    ['maxEfficiency', {}, 'iron', '철손', 'var(--warn)'],
    ['maxEfficiency', {}, 'copper', '동손', 'var(--pw)'],
    ['maxEfficiency', {}, 'best', 'm = √', 'var(--ok)'],
    ['capacitorEnergy', {}, 'area', '색칠한 넓이', 'var(--ok)'],
    ['capacitorEnergy', {}, 'rect', '점선 사각형', 'var(--bad)'],
    ['petersenCoil', { ratio: 1 }, 'fault', '지락전류', 'var(--ok)'],
    ['petersenCoil', { ratio: 3 }, 'fault', '지락전류', 'var(--bad)'],
    ['parallelBank', {}, 'gap', '차전압', 'var(--bad)'],
  ])('%s %o: %s', (type, props, key, label, color) => {
    const look = (focus: string[]) => {
      const { container, unmount } = render(<Visual spec={{ type, props }} override={{ focus }} />);
      const text = [...container.querySelectorAll('svg text')].find((t) => t.textContent!.startsWith(label))!;
      const got = { color: text.getAttribute('fill'), size: Number(text.getAttribute('font-size')) };
      unmount();
      return got;
    };
    expect(look([key]).color).toBe(color);
    expect(look([key]).size).toBeGreaterThan(look([]).size);
  });
});

describe('모든 조작에서 선이나 점이 글자를 가리지 않는다', () => {
  it.each<[VisualType, string[]]>([
    ['lineCharge', ['lines', 'coef', 'point']],
    ['chargedSphere', ['E', 'V', 'surface']],
    ['capacitorEnergy', ['area', 'point', 'rect']],
    ['bundledConductor', ['re', 'L', 'C', 'corona', 'power']],
    ['petersenCoil', ['coil', 'cap', 'fault']],
    ['saturationCurve', ['zs', 'ks']],
    ['voltageRegulation', ['p', 'q', 'eps']],
    ['maxEfficiency', ['iron', 'copper', 'best']],
    ['parallelBank', ['shift', 'gap', 'grid']],
  ])('%s', (type, keys) => {
    for (const focus of [[], keys]) expect(sweepAll({ type, props: { focus } }), `focus ${focus}`).toEqual([]);
  });

  it('병렬운전: 결선 16쌍 모두', () => {
    expect(['Δ-Δ', 'Y-Y', 'Δ-Y', 'Y-Δ'].flatMap((a) => sweepAll({ type: 'parallelBank', props: { a } }))).toEqual([]);
  });
});
