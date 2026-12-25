/** 본문의 @check: 예제의 계산을 시험이 다시 해 본다. 각도 함수는 도(°)로 받는다 */
const D = Math.PI / 180;
const NAMES = {
  pi: Math.PI, e: Math.E, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log10: Math.log10, min: Math.min, max: Math.max,
  sin: (d: number) => Math.sin(d * D), cos: (d: number) => Math.cos(d * D), tan: (d: number) => Math.tan(d * D),
  asin: (v: number) => Math.asin(v) / D, acos: (v: number) => Math.acos(v) / D, atan: (v: number) => Math.atan(v) / D,
  sinr: Math.sin, cosr: Math.cos, hypot: Math.hypot, eps0: 8.8541878128e-12, mu0: 4e-7 * Math.PI,
};
export const evaluate = (expr: string): number => Number(new Function(...Object.keys(NAMES), `"use strict"; return (${expr.replace(/\^/g, '**')});`)(...Object.values(NAMES)));

/** 답에 적은 자릿수에서 반올림한 값과 같으면 맞다. '1.2e3'처럼 적어도 된다 */
export function agrees(expr: string, want: string): boolean {
  const w = Number(want);
  const m = /^-?\d*(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(want.trim())!;
  const unit = 10 ** (Number(m[2] ?? 0) - (m[1]?.length ?? 0));
  const got = evaluate(expr);
  return Number.isFinite(got) && Math.abs(got - w) <= unit * 0.501 + Math.abs(w) * 1e-9;
}

/** 글과 식에 적힌 수. 지수와 아래첨자는 빼고, 쉼표를 넣은 수, 분수, 10의 거듭제곱(9\times10^9)을 함께 읽는다. 앞의 −는 식의 빼기일 수도 있다 */
export function numbersIn(text: string): { value: number; minus: boolean }[] {
  const t = text.replace(/−/g, '-').replace(/\[-?\d+pt\]|(?<!10)\^(?:\{-?\d+\}|\d)|_(?:\{\d+\}|\d)/g, ' ').replace(/(\d)(?:,|\{,\}|\\,)(?=\d{3}(?!\d))/g, '$1');
  const out: { value: number; minus: boolean }[] = [];
  const add = (value: number, sign: string | undefined) => out.push({ value, minus: !!sign });
  for (const m of t.matchAll(/(-\s*)?(?<![\d.])(\d+(?:\.\d+)?)(?:\s*(?:\\times|×)\s*10\^(?:\{(-?\d+)\}|(\d)))?/g)) add(Number(m[2]) * 10 ** Number(m[3] ?? m[4] ?? 0), m[1]);
  for (const m of t.matchAll(/(-\s*)?(?<![\d.]|(?:\\times|×)\s*)10\^(?:\{(-?\d+)\}|(\d))/g)) add(10 ** Number(m[2] ?? m[3]), m[1]);
  for (const m of t.matchAll(/(-\s*)?(?:\\d?frac(?:\{(\d+)\}\{(\d+)\}|(\d)(\d))|(?<![\d.])(\d+)\/(\d+))/g)) add(Number(m[2] ?? m[4] ?? m[6]) / Number(m[3] ?? m[5] ?? m[7]), m[1]);
  return out;
}
const near = (a: number, b: number) => Math.abs(a - b) <= Math.abs(b) * 1e-9;

/** @check 의 값이 글에 적혀 있는지. 읽는 사람이 보는 것은 @check 가 아니라 글이다 */
export function shows(text: string, want: string): boolean {
  const w = Number(want);
  return numbersIn(text).some((n) => near(n.value, Math.abs(w)) && (w >= 0 || n.minus));
}

const head = (v: number) => (v === 0 ? 0 : Number((v / 10 ** Math.floor(Math.log10(v) + 1e-12)).toPrecision(9)));
/**
 * 적힌 수 가운데 어느 @check 에도 없는 것. 물음의 수나 풀이의 답만 바꾸면 여기에 걸린다.
 * 10의 거듭제곱은 떼고 견준다(5 nC 를 5e-9 로 넣는다). 0과 1, '3상'이나 '2차'처럼 이름에 든 수는 보지 않는다.
 */
export function unused(text: string, checks: readonly { expr: string; want: string }[]): number[] {
  const used = new Set(checks.flatMap((c) => [...`${c.expr} ${c.want}`.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi)].map(([n]) => head(Number(n)))));
  return numbersIn(text.replace(/\d+(?=상|차|선|회선|종|단|호|형)/g, '')).map((n) => n.value).filter((v) => ![0, 1].includes(head(v)) && !used.has(head(v)));
}
/** 식에서 = 바로 뒤에 홀로 나온 수. 셈의 결과다 */
export const results = (text: string) => [...text.matchAll(/=\s*(-?\d[\d.,]*(?:\s*\\times\s*10\^(?:\{-?\d+\}|\d))?)(?=\s*(?:\\ |\\,|\\\\|\$|\\mathrm|\\end|;|$|&?=))/g)].map((m) => m[1]).join(' ; ');
