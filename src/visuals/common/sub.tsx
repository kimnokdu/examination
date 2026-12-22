import type { ReactNode } from 'react';

/** `_` 뒤의 한 글자 또는 중괄호 안 전체가 아래첨자다: 'R_L', 'P_{max}', 'jX_sI'. 홀수 번째 조각이 아래첨자 */
const split = (s: string) => s.split(/_(\{[^{}]+\}|[^\s{}])/).map((t, i) => (i % 2 ? t.replace(/^\{|\}$/g, '') : t));

/** SVG 글자용: <text …>{svgSub('R_L = 1.00R')}</text> */
export function svgSub(s: string): ReactNode {
  const parts = split(s);
  if (parts.length === 1) return s;
  // 아래첨자는 0.75배 글자를 0.21em 내리고, 다음 조각이 그만큼 되돌린다(0.28 × 0.75 = 0.21)
  return parts.map((t, i) => (i % 2
    ? <tspan key={i} dy="0.28em" fontSize="0.75em">{t}</tspan>
    : t && <tspan key={i} dy={i > 0 ? '-0.21em' : undefined}>{t}</tspan>));
}

/** HTML 글자용(캡션, 슬라이더·버튼 이름) */
export function htmlSub(s: string): ReactNode {
  const parts = split(s);
  return parts.length === 1 ? s : parts.map((t, i) => (i % 2 ? <sub key={i}>{t}</sub> : t));
}
