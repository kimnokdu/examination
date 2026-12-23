import css from '../../theme.css?raw';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Visual } from '../Visual';
import { SMOKE_CASES } from './cases';

/** theme.css 에서 선택자가 맞는 블록들의 `--이름: 값` */
const vars = (selector: string): Record<string, string> => Object.fromEntries(
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, s]) => s.trim() === selector)
    .flatMap(([, , body]) => [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()])),
);
const light = vars(':root');
const dark = vars(':root[data-theme=dark]');

const luminance = (hex: string) => [1, 3, 5]
  .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** 도해 글자마다 실제로 칠해지는 색 토큰과 그 글자. 칠한 도형 위의 글자(on-fill)는 바탕이 달라 뺀다 */
function textTokens(): Map<string, string> {
  const ink = vars('.viz-svg text');
  const used = new Map<string, string>();
  for (const spec of SMOKE_CASES) {
    const { container, unmount } = render(<Visual spec={spec} />);
    for (const t of container.querySelectorAll('.viz-svg text:not(.on-fill)')) {
      const own = t.matches('[fill]') ? t : t.closest('[fill]'); // 색은 fill 속성으로만 준다
      const token = /var\(--([\w-]+)/.exec(own?.getAttribute('fill') ?? '')?.[1];
      // 규칙은 글자에 직접 쓴 색만 바꾼다. <g fill> 에서 물려받은 색은 그대로다
      const real = own === t ? /var\(--([\w-]+)\)/.exec(ink[token!] ?? '')?.[1] ?? token : token;
      if (real) used.set(real, `${spec.type} "${t.textContent}"`);
    }
    unmount();
  }
  return used;
}

describe('글자색', () => {
  it('어두운 테마의 색은 두 곳(data-theme, prefers-color-scheme)에 똑같이 적혀 있다', () => {
    expect(vars(':root:not([data-theme=light])')).toEqual(dark);
  });

  it('도해와 상태 글자는 두 테마의 모든 바탕에서 4.5:1 이상으로 구분된다', () => {
    const tokens = new Map([...textTokens(), ...['text', 'ok-ink', 'bad-ink', 'warn-ink'].map((t): [string, string] => [t, 'theme.css'])]);
    const weak: string[] = [];
    for (const [theme, colors] of Object.entries({ light, dark: { ...light, ...dark } })) {
      for (const [token, where] of tokens) {
        for (const bg of ['bg', 'surface', 'surface-2']) {
          const ratio = contrast(colors[token], colors[bg]);
          if (ratio < 4.5) weak.push(`${theme} --${token} / --${bg} ${ratio.toFixed(2)}: ${where}`);
        }
      }
    }
    expect(weak).toEqual([]);
  });
});
