import css from '../../theme.css?raw';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Visual } from '../Visual';
import { SMOKE_CASES } from './cases';

/** theme.css 의 규칙마다 [선택자, 내용] */
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => [selector.trim(), body]);
/** 선택자가 맞는 규칙들의 `--이름: 값` */
const vars = (selector: string): Record<string, string> => Object.fromEntries(
  rules.filter(([s]) => s === selector).flatMap(([, body]) => [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()])),
);
const light = vars(':root');
const dark = vars(':root[data-theme=dark]');
/** 규칙에서 글자색으로 쓴 토큰과 그 선택자. 별점(.stars)은 글자가 아니라 표시이고, --on-accent 는 강조색 위에만 쓴다 */
const ruleTokens = rules.filter(([selector]) => selector !== '.stars')
  .flatMap(([selector, body]) => [...body.matchAll(/(?<![-\w])color:\s*var\(--([\w-]+)\)/g)].map(([, token]): [string, string] => [token, selector]))
  .filter(([token]) => token !== 'on-accent');

const rgb = (color: string): number[] => {
  if (!/^#[\da-f]{6}$/i.test(color)) throw new Error(`여섯 자리 색이 아님: ${color}`);
  return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
};
const luminance = (color: number[]) => color
  .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: number[], b: number[]) => {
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
      const fill = own?.getAttribute('fill') ?? 'currentColor';
      if (!token && fill !== 'currentColor') throw new Error(`테마 색이 아닌 글자색 ${fill}: ${spec.type} "${t.textContent}"`);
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

  it('도해와 화면의 글자는 두 테마의 모든 바탕에서 4.5:1 이상으로 구분된다', () => {
    const tokens = [...textTokens(), ...ruleTokens];
    const weak: string[] = [];
    let banners = 0;
    for (const [theme, colors] of Object.entries({ light, dark: { ...light, ...dark } })) {
      const check = (token: string, bg: number[], name: string, where: string) => {
        const ratio = contrast(rgb(colors[token]), bg);
        if (!(ratio >= 4.5)) weak.push(`${theme} --${token} / ${name} ${ratio.toFixed(2)}: ${where}`);
      };
      for (const [token, where] of tokens) {
        for (const bg of ['bg', 'surface', 'surface-2']) check(token, rgb(colors[bg]), `--${bg}`, where);
      }
      // 채점 결과 띠의 바탕: --surface 에 같은 계열 색을 섞는다
      for (const [, key, share] of css.matchAll(/\.result-banner\.\w+\{[^}]*color-mix\(in srgb,var\(--(\w+)\) (\d+)%,var\(--surface\)\)/g)) {
        const mixed = rgb(colors.surface).map((v, i) => v + (rgb(colors[key])[i] - v) * (Number(share) / 100));
        check(`${key}-ink`, mixed, `--${key} ${share}%`, '.result-banner');
        banners += 1;
      }
    }
    expect(weak).toEqual([]);
    expect(banners).toBe(4); // 두 테마의 정답·오답
  });
});
