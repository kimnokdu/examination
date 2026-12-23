# 07 · 도해 보강 (Task 19–24) — 2026-12-22 추가

전 과목을 점검해 보니 38문항은 풀이와 맞는 그림이 없고(그림 없음 35, 관계없는 그림 3), 개념 카드 6개에도 그림이 없다. "기출문제와 그에 따른 시각적인 해설"이라는 요구와 설계 문서 성공 기준 2(단계별 풀이를 도해와 함께 본다)를 채우기 위해 도해를 추가한다.

공통 제약은 `00-overview.md`의 Global Constraints를 따른다. 실행 순서: 19 → 20 → 21 → 22 → 23 → 24 (공통 부품을 19가 만들고, 24가 전체 검사를 켠다). 모두 Task 17·18보다 먼저 한다.

**도해 공통 규칙 (모든 새 도해)**
- 파일 하나 = 도해 하나 = `VisualType` 하나. 위치는 `src/visuals/<과목>/이름.tsx`. 여러 화면이 한 도해 안에서 바뀌면 props로 고른다.
- `<Figure viewBox title caption controls>`로 감싼다. `viewBox` 폭은 360, 높이는 290 이하. 글자는 11 이상, `fontSize` 속성으로 쓴다. 글자에 `transform`을 쓰지 않고, 자리를 따로 잡은 `<tspan>`(x·y·dx)도 쓰지 않는다(글자 배치 검사가 읽지 못한다).
- **아래첨자는 `common/sub.tsx`로 만든다(Task 20 Step 2-1).** `_` 뒤 한 글자 또는 중괄호 안 전체가 아래첨자다: `R_L`, `P_{max}`, `jX_sI`. 그림 글자는 `<text …>{svgSub('R_L = 1.00R')}</text>`, 캡션·슬라이더 이름·버튼·축 이름·`Arrow` 이름표·`HBar`·`Frac`은 문자열에 그대로 쓰면 부품이 바꾼다. 숫자 하나짜리(₀₁₂)는 유니코드를 써도 되지만 글자 아래첨자 유니코드(ₛ, ₙ, ₘ …)는 쓰지 않는다(글꼴에 없는 휴대폰이 있다). `Vs`, `Ia`처럼 풀어 쓰지도 않는다.
- 색은 테마 토큰만: 전압·전계 계열 `--cc`, 전류·자계 계열 `--pw`, 결과·정상 `--ok`, 위험·한계 `--bad`, 기준·중간값 `--warn`, 보조 `--muted`, 틀 `--line`, 강조 `--accent`(emph가 처리). 색을 채운 도형 위 글자에는 `className="on-fill"`.
- 강조는 `emph(focus, key, 기본색, 기본굵기)`와 `isFocus(focus, key)`로 한다. **focus 키 이름은 이 문서 그대로** 쓴다. 강조하면 그림이 실제로 달라져야 한다(선 굵기·색 또는 채움).
- 조작은 `<Slider>`(최대 2개)와 `<Seg>`. 슬라이더·버튼 값은 `useSyncedState(prop)`로 두어 해설 단계를 넘기면 다시 맞춰진다.
- props가 빠지거나 모르는 문자열이면 기본값으로 그린다. 슬라이더 양 끝에서도 `NaN`·`Infinity`가 나오면 안 된다.
- 캡션은 지금 수치로 계산한 한 줄이다(대입식 → 결과). 유니코드로 쓴다(θ, √, ², ₁, ·, ×, ⁻⁶).
- 이 문서의 좌표는 권장값이다. 그려 보고 겹치거나 답답하면 옮긴다. **물리 방향, 비율, 문구, focus 키는 바꾸지 않는다.** 방향이 틀린 그림은 결함이다.
- 새 도해마다: `VisualType`에 이름 추가 → `registry.ts` 등록 → `src/visuals/__tests__/cases.ts`의 `SMOKE_CASES`와 `CHECKED_TYPES`에 추가 → 콘텐츠의 `visual`·`highlight` 연결.
- `Figure`의 `title`은 화면 읽기 프로그램이 읽는 이름이다. 그림마다 다르게 쓴다.

---

### Task 19: 공통 부품·글자 배치 검사 + 전기자기학 도해 7종

**Files:**
- Create: `src/visuals/common/plot.tsx`, `src/visuals/common/Seg.tsx`, `src/visuals/common/HBar.tsx`, `src/visuals/math/em.ts`
- Create: `src/visuals/em/Refraction.tsx`, `CurrentLoop.tsx`, `CoupledCoils.tsx`, `SkinDepth.tsx`, `WaveMedium.tsx`, `DisplacementCurrent.tsx`, `PlaneWave.tsx`
- Create(Test): `src/visuals/__tests__/cases.ts`, `src/visuals/__tests__/textBoxes.ts`, `src/visuals/__tests__/textBoxes.test.tsx`, `src/visuals/__tests__/em.test.ts`, `src/content/__tests__/figures.test.tsx`
- Modify: `src/content/types.ts`(VisualType), `src/visuals/registry.ts`, `src/content/em.ts`, `src/visuals/MagneticField.tsx`, `src/visuals/__tests__/smoke.test.tsx`

**Interfaces:**
- Consumes: `Figure`, `Slider`, `Arrow`, `useSyncedState`, `geom.ts`(`polar`, `arcPath`, `rad`, `emph`, `f1`, `f2`), `isFocus`
- Produces (Task 20~23이 쓴다):
  - `plot.tsx`: `Box {x0,x1,y0,y1}`, `Scale {box, x(v), y(v), path(fn, from?, to?, n?)}`, `makeScale(box, [xa,xb], [ya,yb]): Scale`, `<Axes s xTicks? yTicks? xLabel? yLabel? fmtX? fmtY? />`
  - `Seg.tsx`: `<Seg label options value onChange />` (options: `{ value, label }[]`)
  - `HBar.tsx`: `<HBar x y name value width color h? />`
  - `cases.ts`: `SMOKE_CASES: VisualSpec[]`, `CHECKED_TYPES: ReadonlySet<VisualType>`
  - `figures.test.tsx`: `NEW_TYPES`에 든 도해를 쓰는 문항은 모든 단계에 강조가 있고, 강조가 그림을 바꾼다
  - `math/em.ts`: 아래 Step 2의 함수들
  - `VisualType` 추가: `'refraction' | 'currentLoop' | 'coupledCoils' | 'skinDepth' | 'waveMedium' | 'displacementCurrent' | 'planeWave'`

- [ ] **Step 1: 공통 부품**

`src/visuals/common/plot.tsx`
```tsx
/** 그래프 영역(픽셀). y0 이 위, y1 이 아래 */
export interface Box { x0: number; x1: number; y0: number; y1: number }
export interface Scale {
  box: Box;
  x: (v: number) => number;
  y: (v: number) => number;
  /** fn 의 그래프. 세로 범위를 벗어난 구간에서는 선을 끊는다 */
  path: (fn: (v: number) => number, from?: number, to?: number, n?: number) => string;
}

export function makeScale(box: Box, [xa, xb]: readonly [number, number], [ya, yb]: readonly [number, number]): Scale {
  const x = (v: number) => box.x0 + ((v - xa) / (xb - xa)) * (box.x1 - box.x0);
  const y = (v: number) => box.y1 - ((v - ya) / (yb - ya)) * (box.y1 - box.y0);
  const slack = (yb - ya) * 1e-6;
  const path: Scale['path'] = (fn, from = xa, to = xb, n = 200) => {
    let d = '';
    let pen = false;
    for (let i = 0; i <= n; i++) {
      const v = from + ((to - from) * i) / n;
      const f = fn(v);
      if (!Number.isFinite(f) || f < ya - slack || f > yb + slack) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${x(v).toFixed(1)} ${y(f).toFixed(1)} `;
      pen = true;
    }
    return d.trim();
  };
  return { box, x, y, path };
}

/** 축·눈금·격자. 세로축 이름은 그래프 위, 가로축 이름은 눈금 숫자 아래(그래프 아래로 32 를 비워 둔다) */
export function Axes({ s, xTicks = [], yTicks = [], xLabel, yLabel, fmtX = String, fmtY = String }: {
  s: Scale; xTicks?: readonly number[]; yTicks?: readonly number[]; xLabel?: string; yLabel?: string;
  fmtX?: (v: number) => string; fmtY?: (v: number) => string;
}) {
  const { x0, x1, y0, y1 } = s.box;
  return (
    <g>
      {xTicks.map((v) => <line key={`gx${v}`} x1={s.x(v)} y1={y0} x2={s.x(v)} y2={y1} stroke="var(--line)" strokeWidth={0.8} />)}
      {yTicks.map((v) => <line key={`gy${v}`} x1={x0} y1={s.y(v)} x2={x1} y2={s.y(v)} stroke="var(--line)" strokeWidth={0.8} />)}
      <path d={`M${x0} ${y0} V${y1} H${x1}`} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
      {xTicks.map((v) => <text key={`tx${v}`} x={s.x(v)} y={y1 + 14} fontSize="11" textAnchor="middle" fill="var(--muted)">{fmtX(v)}</text>)}
      {yTicks.map((v) => <text key={`ty${v}`} x={x0 - 5} y={s.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{fmtY(v)}</text>)}
      {yLabel && <text x={x0} y={y0 - 7} fontSize="11" fill="var(--muted)">{yLabel}</text>}
      {xLabel && <text x={x1} y={y1 + 28} fontSize="11" textAnchor="end" fill="var(--muted)">{xLabel}</text>}
    </g>
  );
}
```

`src/visuals/common/Seg.tsx`
```tsx
/** 여러 보기 중 하나를 고르는 버튼 줄 */
export function Seg<T extends string | number | boolean>({ label, options, value, onChange }: {
  label: string; options: readonly { value: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}
```

`src/visuals/common/HBar.tsx`
```tsx
/** 가로 막대 한 줄: 왼쪽 이름, 막대, 막대 끝에 값. (x, y) 는 막대의 왼쪽 위 */
export function HBar({ x, y, name, value, width, color, h = 16 }: {
  x: number; y: number; name: string; value: string; width: number; color: string; h?: number;
}) {
  const w = Math.max(0, width);
  return (
    <g>
      <text x={x - 6} y={y + h / 2 + 4} fontSize="12" textAnchor="end">{name}</text>
      <rect x={x} y={y} width={w} height={h} rx={2} fill={color} stroke="none" />
      <text x={x + w + 6} y={y + h / 2 + 4} fontSize="12" fill={color}>{value}</text>
    </g>
  );
}
```

- [ ] **Step 2: 수학 헬퍼 (테스트 먼저)**

`src/visuals/__tests__/em.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import {
  loopAxisField, mutualInductance, refractedFieldRatio, refractionAngle, seriesInductance, skinDepthRatio, waveImpedancePi, waveSpeed,
} from '../math/em';

const rad = (d: number) => (d * Math.PI) / 180;

describe('유전체 경계의 굴절', () => {
  it('ε 2 → 6, 입사 30° 이면 굴절 60°', () => expect(refractionAngle(30, 2, 6)).toBeCloseTo(60, 9));
  it('ε 가 작은 쪽으로 가면 법선에 가까워진다', () => expect(refractionAngle(30, 2, 1)).toBeCloseTo(16.102, 3));
  it('0° 와 90° 는 그대로', () => {
    expect(refractionAngle(0, 2, 6)).toBe(0);
    expect(refractionAngle(90, 2, 6)).toBe(90);
  });
  it.each([[30, 2, 6], [50, 3, 1], [75, 1, 9]])('θ₁=%s ε₁=%s ε₂=%s: 접선 E 와 법선 D 가 연속', (t1, e1, e2) => {
    const t2 = refractionAngle(t1, e1, e2);
    const k = refractedFieldRatio(t1, e1, e2);
    expect(k * Math.sin(rad(t2))).toBeCloseTo(Math.sin(rad(t1)), 9);
    expect(e2 * k * Math.cos(rad(t2))).toBeCloseTo(e1 * Math.cos(rad(t1)), 9);
  });
});

describe('원형 코일', () => {
  it('중심 자계 NI/(2a) = 100 AT/m', () => expect(loopAxisField(10, 2, 0.1)).toBeCloseTo(100, 9));
  it('축 위 x = a 에서는 중심의 1/(2√2) 배', () => expect(loopAxisField(10, 2, 0.1, 0.1) / loopAxisField(10, 2, 0.1)).toBeCloseTo(1 / (2 * Math.SQRT2), 9));
});

describe('인덕턴스 접속', () => {
  it('M = k√(L₁L₂)', () => expect(mutualInductance(4, 9, 0.5)).toBe(3));
  it('가동 19, 차동 7', () => {
    expect(seriesInductance(4, 9, 3, true)).toBe(19);
    expect(seriesInductance(4, 9, 3, false)).toBe(7);
  });
});

describe('표피 두께와 전자파', () => {
  it('주파수 4배 → 1/2, 100배 → 1/10', () => {
    expect(skinDepthRatio(4)).toBe(0.5);
    expect(skinDepthRatio(100)).toBeCloseTo(0.1, 12);
  });
  it('εs = 4, μs = 1: 1.5×10⁸ m/s, 60π Ω', () => {
    expect(waveSpeed(4, 1)).toBe(1.5e8);
    expect(waveImpedancePi(4, 1)).toBe(60);
  });
  it('진공: 3×10⁸ m/s, 120π Ω', () => {
    expect(waveSpeed(1, 1)).toBe(3e8);
    expect(waveImpedancePi(1, 1)).toBe(120);
  });
});
```

Run: `npx vitest run src/visuals/__tests__/em.test.ts` → FAIL (모듈 없음)

`src/visuals/math/em.ts`
```ts
const RAD = Math.PI / 180;

/** 유전체 경계의 굴절각(도, 법선 기준): tanθ₂ = tanθ₁·ε₂/ε₁ */
export function refractionAngle(theta1: number, eps1: number, eps2: number): number {
  if (theta1 <= 0) return 0;
  if (theta1 >= 90) return 90;
  return Math.atan((Math.tan(theta1 * RAD) * eps2) / eps1) / RAD;
}

/** |E₂|/|E₁|: 접선 성분은 그대로, 법선 성분은 ε₁/ε₂ 배 */
export const refractedFieldRatio = (theta1: number, eps1: number, eps2: number): number =>
  Math.hypot(Math.sin(theta1 * RAD), (Math.cos(theta1 * RAD) * eps1) / eps2);

/** 원형 코일 축 위(중심에서 x [m])의 자계 [AT/m]. x = 0 이면 NI/(2a) */
export const loopAxisField = (N: number, I: number, a: number, x = 0): number => (N * I * a * a) / (2 * (a * a + x * x) ** 1.5);

export const mutualInductance = (L1: number, L2: number, k: number): number => k * Math.sqrt(L1 * L2);

/** 직렬 합성 인덕턴스: 가동 +2M, 차동 −2M */
export const seriesInductance = (L1: number, L2: number, M: number, aiding: boolean): number => L1 + L2 + (aiding ? 2 : -2) * M;

/** 주파수를 n 배로 했을 때 표피 두께의 배율 */
export const skinDepthRatio = (n: number): number => 1 / Math.sqrt(n);

/** 무손실 매질의 전파속도 [m/s] */
export const waveSpeed = (eps: number, mu: number): number => 3e8 / Math.sqrt(eps * mu);
/** 무손실 매질의 고유임피던스를 π 로 나눈 값(120 이면 120π Ω) */
export const waveImpedancePi = (eps: number, mu: number): number => 120 * Math.sqrt(mu / eps);
```

Run: 같은 명령 → PASS

- [ ] **Step 3: 글자 배치 검사와 강조 검사 (공통 테스트)**

`src/visuals/__tests__/cases.ts` — `smoke.test.tsx`에 있던 `SMOKE_CASES` 배열을 그대로 옮기고(내용 변경 없음), `smoke.test.tsx`는 여기서 가져온다. 이어서:
```ts
/** 글자 배치까지 검사하는 도해. 나머지(phasor·torqueSlip·grounding)는 뒤 Task 에서 고치며 추가한다. */
export const CHECKED_TYPES: ReadonlySet<VisualType> = new Set<VisualType>([
  'circuit', 'waveform', 'stepResponse', 'bode', 'electricField', 'magneticField', 'transmissionLine', 'clearance',
  'refraction', 'currentLoop', 'coupledCoils', 'skinDepth', 'waveMedium', 'displacementCurrent', 'planeWave',
]);
```
`SMOKE_CASES` 끝에 새 도해를 기본 props와 경계 props로 추가한다:
```ts
  { type: 'refraction' }, { type: 'refraction', props: { theta1: 60, eps1: 6, eps2: 2 } },
  { type: 'currentLoop' }, { type: 'currentLoop', props: { a: 0.05 } },
  { type: 'coupledCoils' }, { type: 'coupledCoils', props: { L1: 16, L2: 4, k: 0.25, aiding: false } },
  { type: 'skinDepth' }, { type: 'skinDepth', props: { n: 25 } },
  { type: 'waveMedium' }, { type: 'waveMedium', props: { eps: 1, mu: 4 } },
  { type: 'displacementCurrent' }, { type: 'displacementCurrent', props: { charging: false } },
  { type: 'planeWave' },
```

`src/visuals/__tests__/textBoxes.ts`
```ts
/** SVG 글자가 차지하는 상자를 어림한다(브라우저에서 잰 글자 244개로 맞춘 폭). jsdom 은 글자 크기를 계산하지 못한다. */
export interface TextBox { text: string; x0: number; x1: number; y0: number; y1: number }

const charWidth = (ch: string): number => {
  if (/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/.test(ch)) return 0.92;
  if (/[\u00B2\u00B3\u00B9\u2070-\u209F]/.test(ch)) return 0.4;
  if (/[0-9]/.test(ch)) return 0.55;
  if (/[A-Z\u0391-\u03A9]/.test(ch)) return 0.64;
  if (/[a-z\u03B1-\u03C9]/.test(ch)) return 0.52;
  if (/[ .,·:;'′|()[\]]/.test(ch)) return 0.3;
  return 0.62;
};

export const textWidth = (s: string, fontSize: number): number => [...s].reduce((w, ch) => w + charWidth(ch), 0) * fontSize;

export function textBoxes(svg: Element): TextBox[] {
  return [...svg.querySelectorAll('text')].filter((t) => t.textContent !== '').map((t) => {
    const text = t.textContent ?? '';
    const f = Number(t.getAttribute('font-size') ?? 12);
    const w = textWidth(text, f);
    const x = Number(t.getAttribute('x') ?? 0);
    const y = Number(t.getAttribute('y') ?? 0);
    const anchor = t.getAttribute('text-anchor') ?? 'start';
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { text, x0, x1: x0 + w, y0: y - 0.78 * f, y1: y + 0.18 * f };
  });
}

/** 글자 배치 문제를 문장으로 돌려준다(없으면 빈 배열). tol: 눈감아 주는 겹침(px) */
export function textProblems(svg: Element, tol = 2): string[] {
  const out: string[] = [];
  const [, , vw, vh] = (svg.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
  for (const t of svg.querySelectorAll('text')) {
    if (Number(t.getAttribute('font-size') ?? 12) < 11) out.push(`11 보다 작은 글자: ${t.textContent}`);
    if (t.closest('[transform]')) out.push(`transform 안의 글자: ${t.textContent}`);
    if (t.querySelector('tspan')) out.push(`tspan 을 쓴 글자: ${t.textContent}`);
  }
  const boxes = textBoxes(svg);
  boxes.forEach((a, i) => {
    if (a.x0 < -tol || a.x1 > vw + tol || a.y0 < -tol || a.y1 > vh + tol) out.push(`화면 밖: ${a.text}`);
    for (const b of boxes.slice(i + 1)) {
      const dx = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const dy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (dx > tol && dy > tol) out.push(`겹침: ${a.text} ↔ ${b.text}`);
    }
  });
  return out;
}
```

`src/visuals/__tests__/textBoxes.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { allConcepts, allQuestions } from '../../content';
import type { VisualSpec } from '../../content/types';
import { Visual } from '../Visual';
import { CHECKED_TYPES, SMOKE_CASES } from './cases';
import { textProblems } from './textBoxes';

interface Case { name: string; spec: VisualSpec; override?: Record<string, unknown> }
const checked = (spec: VisualSpec | null | undefined): spec is VisualSpec => !!spec && CHECKED_TYPES.has(spec.type);

const cases: Case[] = [
  ...SMOKE_CASES.filter(checked).map((spec) => ({ name: JSON.stringify(spec), spec })),
  ...allConcepts.flatMap(({ id, visual }) => (checked(visual) ? [{ name: id, spec: visual }] : [])),
  ...allQuestions.flatMap(({ id, visual, steps }) => (checked(visual)
    ? [{ name: id, spec: visual }, ...steps.map((s, i) => ({ name: `${id} 단계 ${i + 1}`, spec: visual, override: s.highlight }))]
    : [])),
];

describe('도해 글자가 서로 겹치거나 화면 밖으로 나가지 않는다', () => {
  it('겹친 글자와 화면 밖 글자를 찾아낸다', () => {
    const { container } = render(
      <svg viewBox="0 0 100 50"><text x={10} y={20}>전압</text><text x={14} y={22}>전류</text><text x={95} y={40}>화면 밖 글자</text></svg>,
    );
    expect(textProblems(container.querySelector('svg')!)).toEqual(['겹침: 전압 ↔ 전류', '화면 밖: 화면 밖 글자']);
  });

  it.each(cases)('$name', ({ spec, override }) => {
    const show = () => render(<Visual spec={spec} override={override} />);
    const problems = new Set<string>();
    const look = (c: HTMLElement, where: string) => {
      for (const p of textProblems(c.querySelector('svg')!)) problems.add(`[${where}] ${p}`);
    };
    const first = show();
    look(first.container, '처음');
    const buttons = first.container.querySelectorAll('button').length;
    first.unmount();
    // 버튼을 누르지 않은 상태와 하나씩 누른 상태마다, 슬라이더를 하나씩 처음부터 끝까지 9곳으로 옮겨 본다.
    for (let b = 0; b <= buttons; b++) {
      const { container, unmount } = show();
      if (b > 0) { fireEvent.click(container.querySelectorAll('button')[b - 1]); look(container, `버튼 ${b}`); }
      container.querySelectorAll<HTMLInputElement>('input[type=range]').forEach((input, s) => {
        const [min, max, start] = [Number(input.min), Number(input.max), input.value];
        for (let k = 0; k <= 8; k++) {
          fireEvent.change(input, { target: { value: String(min + ((max - min) * k) / 8) } });
          look(container, `버튼 ${b || '없음'}, 슬라이더 ${s + 1} = ${input.value}`);
        }
        fireEvent.change(input, { target: { value: start } });
      });
      unmount();
    }
    expect([...problems]).toEqual([]);
  });
});
```

`src/content/__tests__/figures.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { allQuestions } from '..';
import { Visual } from '../../visuals/Visual';
import type { VisualType } from '../types';

/** 07-figures 에서 만든 도해. 이 도해를 쓰는 문항은 모든 단계에 강조가 있어야 한다. */
const NEW_TYPES: ReadonlySet<VisualType> = new Set<VisualType>([
  'refraction', 'currentLoop', 'coupledCoils', 'skinDepth', 'waveMedium', 'displacementCurrent', 'planeWave',
]);
const html = (...args: Parameters<typeof Visual>) => renderToStaticMarkup(<Visual {...args[0]} />);

describe('해설 단계와 도해', () => {
  it('강조가 적힌 단계는 그림이 실제로 바뀐다', () => {
    const still: string[] = [];
    for (const q of allQuestions) {
      if (!q.visual) continue;
      const base = html({ spec: q.visual });
      q.steps.forEach((s, i) => { if (s.highlight && html({ spec: q.visual!, override: s.highlight }) === base) still.push(`${q.id} 단계 ${i + 1}`); });
    }
    expect(still).toEqual([]);
  });

  it('새 도해를 쓰는 문항은 모든 단계에 강조가 있다', () => {
    const missing = allQuestions
      .filter((q) => q.visual && NEW_TYPES.has(q.visual.type))
      .flatMap((q) => q.steps.flatMap((s, i) => (s.highlight ? [] : [`${q.id} 단계 ${i + 1}`])));
    expect(missing).toEqual([]);
  });
});
```

Run: `npx vitest run src/visuals/__tests__/textBoxes.test.tsx src/content/__tests__/figures.test.tsx` → 새 도해가 등록되기 전에는 FAIL(컴포넌트 없음). 기존 8종은 PASS여야 한다. (`renderToStaticMarkup`이 `Visual`의 오류 경계 안에서 던지면 그대로 예외가 난다. 그래서 그림이 깨지면 이 테스트가 실패한다.)

- [ ] **Step 4: 전기자기학 도해 7종**

공통: 기본값은 아래 표기한 props 그대로. 화살표는 `<Arrow>`.

**`refraction`** (`em/Refraction.tsx`, 360×250) — props `theta1=30, eps1=2, eps2=6`, focus `components | theta1 | theta2`
- 경계선: y = 125 가로선. 아래 절반(매질 2)은 `--surface-2`로 옅게 칠한다. 왼쪽 위 "ε₁ = 2ε₀", 왼쪽 아래 "ε₂ = 6ε₀"(채운 곳 위라 `on-fill`). 법선: x = 180 세로 점선, 위쪽 끝에 "법선".
- 전계 E₁: 왼쪽 위에서 경계점 (180, 125)으로 들어오는 화살표. 시작점 = (180 − L₁sinθ₁, 125 − L₁cosθ₁). E₂: 경계점에서 오른쪽 아래로 나가는 화살표, 끝점 = (180 + L₂sinθ₂, 125 + L₂cosθ₂). θ₂ = `refractionAngle`, L₂/L₁ = `refractedFieldRatio`. 긴 쪽이 100px이 되게 함께 줄인다.
- 접선 성분: 경계선 위의 두 구간 [180 − t, 180]과 [180, 180 + t] (t = L₁sinθ₁ = L₂sinθ₂)을 굵게 그리고, E₁의 시작점과 E₂의 끝점에서 경계선까지 세로 점선을 내린다/올린다. "E₁ₜ = E₂ₜ" 한 번 표기. `components`가 켜지면 이 묶음 전체가 강조되고 "D₁ₙ = D₂ₙ"도 표시한다.
- 각: 법선에서 잰 호 두 개와 "θ₁ = 30°", "θ₂ = 60°"(소수 첫째 자리, 정수면 정수로).
- 조작: 슬라이더 `입사각 θ₁` 0~85°, `비유전율 ε₂` 1~10(정수, 매질 1은 props 값으로 고정). 캡션: `tanθ₂ = tanθ₁ × ε₂/ε₁ = 0.58 × 6/2 → θ₂ = 60.0° · ε 가 큰 쪽이 법선에서 더 멀다`

**`currentLoop`** (`em/CurrentLoop.tsx`, 360×290) — props `a=0.1, N=10, I=2`, focus `coil | a | field`
- 위: 비스듬히 본 코일. 중심 (193, 85), 세로 반지름 = a × 490px/m(0.1 m → 49px), 가로 반지름은 세로의 0.38배. 보는 사람은 축의 +x(오른쪽) 앞쪽에 있다. **왼쪽 호가 앞쪽(굵은 실선), 오른쪽 호가 뒤쪽(얇은 선)**이고, 앞쪽 전류는 아래로, 뒤쪽 전류는 위로 흐른다(호 가운데에 화살촉). 이때 자계 H는 축을 따라 **오른쪽**이다.
- 축: y = 85 가로 점선. 중심에서 오른쪽으로 H 화살표(길이 60~90px)와 "H". 반지름 표시: 중심에서 코일 위 끝까지 세로선과 "a". 왼쪽 아래에 "N = 10회, I = 2 A".
- 아래: 축 위 자계 그래프. box {x0: 46, x1: 340, y0: 190, y1: 248}, x −0.3~0.3 m(위 그림과 같은 축척이라 코일 바로 아래가 x = 0), y 0 ~ NI/(2×0.05). 곡선 `loopAxisField`, x = 0에 점과 값 "100 AT/m". 축 이름 "축 위 거리 x (m)", "H (AT/m)".
- 조작: 슬라이더 `반지름 a` 0.05~0.15 (0.01). 캡션: `중심 자계 H = NI/(2a) = 10 × 2 / (2 × 0.10) = 100 AT/m · 직선 도선은 I/(2πr)`

**`coupledCoils`** (`em/CoupledCoils.tsx`, 360×240) — props `L1=4, L2=9, k=0.5, aiding=true`, focus `M | flux | total`
- 위: 한 축 위에 코일 두 개를 직렬로(왼쪽에서 전류 i가 들어가 오른쪽으로 나간다). 점(●) 표시: 첫 코일은 왼쪽 끝, 둘째 코일은 **가동이면 왼쪽 끝, 차동이면 오른쪽 끝**. 자속 화살표 Φ₁은 오른쪽, Φ₂는 가동이면 오른쪽·차동이면 왼쪽. 두 코일 사이에 "M".
- 아래: 막대 세 줄(왼쪽에서 오른쪽으로 쌓는 폭포형). ① L₁과 L₂를 이어 붙인 막대(4 | 9), ② ①의 끝에서 시작해 가동이면 오른쪽으로 +2M, 차동이면 왼쪽으로 −2M, ③ 합성 L = 0부터 결과까지. 축척은 (L₁+L₂+2√(L₁L₂))가 250px. 각 막대에 값("4", "9", "+2M = 6", "19 mH").
- 조작: `<Seg>` 가동접속/차동접속, 슬라이더 `결합계수 k` 0~1 (0.05). 캡션: `M = k√(L₁L₂) = 0.50 × 6 = 3 mH · 가동: L = L₁ + L₂ + 2M = 19 mH` (차동이면 `차동: L = L₁ + L₂ − 2M = 7 mH`)

**`skinDepth`** (`em/SkinDepth.tsx`, 360×230) — props `n=4`, focus `depth1 | depth2`
- 도체 단면 두 개(반지름 60, 중심 (95, 90)·(265, 90)). 제목 "주파수 f", "주파수 4f". 전류밀도는 동심원 20겹의 진하기로: 표면에서 깊이 d의 진하기 = exp(−d/δ). 왼쪽 δ = 30px, 오른쪽 δ = 30·`skinDepthRatio(n)`px.
- 치수: 각 원 아래에 표면(오른쪽 끝)에서 안쪽으로 δ 길이의 치수선과 "δ", "δ′ = 0.5δ". 표면에서 치수선까지 얇은 안내선.
- 조작: 슬라이더 `주파수 배율` 1~25. 캡션: `δ = 1/√(πfμσ) ∝ 1/√f · 주파수 4배 → 표피 두께 1/√4 = 0.50배 · 전류가 표면으로 몰린다`

**`waveMedium`** (`em/WaveMedium.tsx`, 360×230) — props `eps=4, mu=1`, focus `speed | impedance`
- 위 두 줄: "진공"과 "매질" 파형. **같은 시간** 동안 나아간 모습이라 주기 수(3주기)는 같고 거리는 속도에 비례한다: 진공 270px, 매질 270/√(ε_sμ_s)px. 줄 끝에 "3.0×10⁸ m/s", "1.5×10⁸ m/s". 거리 화살표를 파형 아래에.
- 아래 두 줄: 고유임피던스 막대 `<HBar>`(1π Ω당 0.8px): "120π Ω", "60π Ω".
- 조작: 슬라이더 `비유전율 εₛ` 1~9, `비투자율 μₛ` 1~4 (정수). 캡션: `v = 3×10⁸/√(4×1) = 1.50×10⁸ m/s · η = 120π√(1/4) = 60π Ω`

**`displacementCurrent`** (`em/DisplacementCurrent.tsx`, 360×230) — props `charging=true`, focus `conduction | displacement | H`
- 가로 도선 y = 110: 왼쪽 20~150, 오른쪽 210~340. 세로 극판 x = 150, 210(y 65~155). 왼쪽 극판 "+", 오른쪽 "−".
- 충전 중: 도선에 오른쪽 화살표 "전도전류 J", 극판 사이에 왼쪽→오른쪽 점선 화살표 4개와 "∂D/∂t". 자계 H 고리: 도선 둘레(x = 80, x = 280)와 극판 사이(x = 180, 극판보다 높은 타원). 셋 다 **왼쪽 호가 앞쪽이고 아래로** 향한다(오른쪽으로 흐르는 전류의 앙페르 방향).
- 충전 완료: 화살표와 H 고리를 지우고, 극판 사이에 옅은 전기력선(변하지 않는 D)만 남긴다. "i = 0".
- 조작: `<Seg>` 충전 중/충전 완료. 캡션: `∇×H = J + ∂D/∂t · 도선은 전도전류, 극판 사이는 변위전류 · 둘 다 자계를 만든다` / `충전이 끝나면 D가 변하지 않아 ∂D/∂t = 0 · 전류도 자계도 없다`

**`planeWave`** (`em/PlaneWave.tsx`, 360×240) — props `phase=0`(도), focus `E | H | dir`
- 진행 축: (24, 125) → (344, 125) 화살표 "진행 방향 E×H". E는 세로(위가 +), H는 보는 사람 쪽을 향한 축을 왼쪽 아래 대각선으로 비스듬히 그린다(+H = (−0.6, +0.45) 방향). **같은 위상**이라 E가 위로 최대인 곳에서 H는 왼쪽 아래로 최대다. 각 파형에 축까지 잇는 얇은 세로(대각)선.
- 조작: 슬라이더 `시간(위상)` 0~360°(15) → 파형이 오른쪽으로 움직인다(sin(kx − φ)). 캡션: `E ⊥ H, 같은 위상 · 진행 방향 = E × H · E/H = 120π ≈ 377 Ω (진공)`

- [ ] **Step 5: 콘텐츠 연결**

`src/content/em.ts`:

| 문항 | visual | 단계별 highlight (1 → 끝) |
|---|---|---|
| em-q07 | `{ type: 'refraction', props: { theta1: 30, eps1: 2, eps2: 6 } }` | `{ focus: ['components'] }`, `{ focus: ['theta2'] }`, `{ focus: ['theta1', 'theta2'] }` |
| em-q09 | `{ type: 'currentLoop', props: { a: 0.1, N: 10, I: 2 } }` | `{ focus: ['field', 'a'] }`, `{ focus: ['coil', 'a'] }`, `{ focus: ['field'] }` |
| em-q11 | `{ type: 'coupledCoils', props: { L1: 4, L2: 9, k: 0.5 } }` | `{ focus: ['M'] }`, `{ focus: ['flux'] }`, `{ focus: ['total'] }` |
| em-q13 | `{ type: 'skinDepth', props: { n: 4 } }` | `{ focus: ['depth1'] }`, `{ focus: ['depth2'] }`, `{ focus: ['depth1', 'depth2'] }` |
| em-q14 | `{ type: 'waveMedium', props: { eps: 4, mu: 1 } }` | `{ focus: ['speed', 'impedance'] }`, `{ focus: ['speed'] }`, `{ focus: ['impedance'] }` |
| em-q15 | `{ type: 'displacementCurrent' }` | `{ focus: ['conduction'] }`, `{ focus: ['displacement'] }`, `{ focus: ['displacement', 'H'] }` |

- 개념 `em-wave`의 visual을 `{ type: 'planeWave' }`로 바꾼다(지금 그림은 E와 H가 한 줄로 겹쳐 보인다).
- `MagneticField`의 움직이는 도체 그림: `v > 0`일 때 (250, 95)의 `×`도 빼서 "유기전류 i" 글자와 닿지 않게 한다(지금은 (210, 95)만 뺀다).

- [ ] **Step 6: 확인과 커밋**

Run: `npm test`, `npx tsc --noEmit` → 모두 통과, 출력에 경고 없음
새 도해 7종을 그림으로 뽑아 눈으로 본다(방향·겹침·잘림).
```bash
git add src
git commit -m "feat: 전기자기학 도해 7종과 도해 글자 배치 검사"
```

---

### Task 20: 회로이론·제어공학 도해 5종 + 계단응답·보드선도 확장 + 페이저 글자 정리

**Files:**
- Create: `src/visuals/common/Frac.tsx`, `src/visuals/math/ac.ts`, `src/visuals/math/poly.ts`
- Create: `src/visuals/cc/MaxPower.tsx`, `TwoWattmeter.tsx`, `SequenceNetwork.tsx`, `Feedback.tsx`, `PolePlane.tsx`
- Create(Test): `src/visuals/__tests__/ac.test.ts`, `src/visuals/__tests__/poly.test.ts`
- Modify: `src/visuals/math/control.ts`(+ `bodeIntegrator`), `src/visuals/__tests__/control.test.ts`, `src/visuals/StepResponse.tsx`, `src/visuals/Bode.tsx`, `src/visuals/Phasor.tsx`, `src/content/types.ts`, `src/visuals/registry.ts`, `src/content/cc.ts`
- Modify(Test): `src/visuals/__tests__/cases.ts`, `src/content/__tests__/figures.test.tsx`(`NEW_TYPES`), `src/content/__tests__/verify-cc.test.ts`

**Interfaces:**
- Consumes (Task 19): `makeScale`, `<Axes>`, `<Seg>`, `<HBar>`, `SMOKE_CASES`, `CHECKED_TYPES`, `NEW_TYPES`
- Produces: `<Frac x y num den color? fontSize? />`, `svgSub(s)`·`htmlSub(s)`(`common/sub.tsx`), `math/ac.ts`, `math/poly.ts`, `bodeIntegrator(K, w)`, `VisualType` 추가: `'maxPower' | 'twoWattmeter' | 'sequenceNetwork' | 'feedback' | 'polePlane'`

- [ ] **Step 1: 수학 헬퍼 (테스트 먼저)**

`src/visuals/__tests__/ac.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { bestLoadRatio, closedLoopGain, lineGroundFault, loadPowerRatio, twoWattmeter } from '../math/ac';

describe('최대전력 전달', () => {
  it('리액턴스가 0 이면 R_L = R 에서 1', () => {
    expect(loadPowerRatio(1, 0)).toBe(1);
    expect(loadPowerRatio(0.5, 0)).toBeLessThan(1);
    expect(loadPowerRatio(2, 0)).toBeCloseTo(loadPowerRatio(0.5, 0), 12);
  });
  it('리액턴스가 남으면 최적 R_L 이 커지고 최대값은 1 보다 작다', () => {
    const best = bestLoadRatio(2);
    expect(best).toBeCloseTo(Math.sqrt(5), 12);
    expect(loadPowerRatio(best, 2)).toBeCloseTo(0.618, 3);
    for (const r of [best - 0.1, best + 0.1]) expect(loadPowerRatio(r, 2)).toBeLessThan(loadPowerRatio(best, 2));
  });
});

describe('2전력계법', () => {
  it('500 W, 300 W → P 800, Q 346, cosθ 0.918', () => {
    const { P, Q, S, pf } = twoWattmeter(500, 300);
    expect(P).toBe(800);
    expect(Q).toBeCloseTo(346.41, 2);
    expect(S).toBeCloseTo(Math.hypot(800, 346.41), 2);
    expect(pf).toBeCloseTo(0.918, 3);
  });
  it('한쪽이 0 이면 cosθ = 0.5, 둘 다 0 이면 0', () => {
    expect(twoWattmeter(400, 0).pf).toBeCloseTo(0.5, 12);
    expect(twoWattmeter(0, 0).pf).toBe(0);
  });
});

describe('1선 지락', () => {
  it('I0 = E/(Z0+Z1+Z2), Ig = 3I0', () => {
    const { i0, ig } = lineGroundFault(0.1, 0.2, 0.2);
    expect(i0).toBeCloseTo(2, 12);
    expect(ig).toBeCloseTo(6, 12);
  });
});

describe('폐루프 이득', () => {
  it('부궤환 G/(1+GH)', () => expect(closedLoopGain(10, 1)).toBeCloseTo(10 / 11, 12));
  it('정궤환은 GH < 1 일 때만 값이 있다', () => {
    expect(closedLoopGain(10, 0.05, true)).toBeCloseTo(20, 9);
    expect(closedLoopGain(10, 0.1, true)).toBeNull();
    expect(closedLoopGain(10, 1, true)).toBeNull();
  });
});
```

`src/visuals/math/ac.ts`
```ts
/** 전원 내부 임피던스 R + jX 에 부하 R_L + jX_L 을 달았을 때 P/P_max. r = R_L/R, xs = (X + X_L)/R */
export const loadPowerRatio = (r: number, xs: number): number => (4 * r) / ((1 + r) ** 2 + xs * xs);

/** 리액턴스가 xs 만큼 남아 있을 때 전력이 최대가 되는 r */
export const bestLoadRatio = (xs: number): number => Math.hypot(1, xs);

export function twoWattmeter(w1: number, w2: number): { P: number; Q: number; S: number; pf: number } {
  const P = w1 + w2;
  const Q = Math.sqrt(3) * (w1 - w2);
  const S = Math.hypot(P, Q);
  return { P, Q, S, pf: S === 0 ? 0 : P / S };
}

/** a상 1선 지락(고장 임피던스 0) */
export function lineGroundFault(z0: number, z1: number, z2: number, E = 1): { i0: number; ig: number } {
  const i0 = E / (z0 + z1 + z2);
  return { i0, ig: 3 * i0 };
}

/** 상수 이득의 폐루프 값. 정궤환에서 GH ≥ 1 이면 발산하므로 null */
export function closedLoopGain(G: number, H: number, positive = false): number | null {
  if (!positive) return G / (1 + G * H);
  return G * H >= 1 - 1e-9 ? null : G / (1 - G * H);
}
```

`src/visuals/__tests__/poly.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { cubicRoots, routhColumn, signChanges, type Complex } from '../math/poly';

const at = (z: Complex, a: number, b: number, c: number) => {
  const mul = (p: Complex, q: Complex): Complex => ({ re: p.re * q.re - p.im * q.im, im: p.re * q.im + p.im * q.re });
  const z2 = mul(z, z);
  const z3 = mul(z2, z);
  return Math.hypot(z3.re + a * z2.re + b * z.re + c, z3.im + a * z2.im + b * z.im);
};

describe('s³ + 2s² + 3s + K 의 근', () => {
  it.each([-2, 0, 3, 6, 8, 10])('K = %s: 세 근이 모두 방정식을 만족한다', (K) => {
    for (const z of cubicRoots(2, 3, K)) expect(at(z, 2, 3, K)).toBeLessThan(1e-9);
  });
  it('K = 6 이면 −2, ±j√3', () => {
    const [r, p, q] = cubicRoots(2, 3, 6);
    expect(r.re).toBeCloseTo(-2, 9);
    expect(p.re).toBeCloseTo(0, 9);
    expect(Math.abs(p.im)).toBeCloseTo(Math.sqrt(3), 9);
    expect(q.im).toBeCloseTo(-p.im, 12);
  });
  it('실근 세 개도 구한다: (s+1)(s+2)(s+3)', () => {
    expect(cubicRoots(6, 11, 6).map((z) => z.re).sort((a, b) => a - b).map((v) => Number(v.toFixed(6)))).toEqual([-3, -2, -1]);
  });
});

describe('루스표 1열', () => {
  it('1, 2, (6−K)/2, K', () => {
    expect(routhColumn(2, 3, 3)).toEqual([1, 2, 1.5, 3]);
    expect(routhColumn(2, 3, 8)).toEqual([1, 2, -1, 8]);
  });
  it.each([[3, 0], [8, 2], [-2, 1]])('K = %s 이면 부호 변화 %s번 = 우반면 근의 수', (K, n) => {
    expect(signChanges(routhColumn(2, 3, K))).toBe(n);
    expect(cubicRoots(2, 3, K).filter((z) => z.re > 1e-9)).toHaveLength(n);
  });
});
```

`src/visuals/math/poly.ts`
```ts
export interface Complex { re: number; im: number }

/** s³ + a·s² + b·s + c = 0 의 세 근. 실근 하나를 이분법으로 찾고 나머지는 2차식으로 푼다. */
export function cubicRoots(a: number, b: number, c: number): [Complex, Complex, Complex] {
  const f = (x: number) => ((x + a) * x + b) * x + c;
  let hi = 1 + Math.max(Math.abs(a), Math.abs(b), Math.abs(c)); // 모든 근의 절댓값보다 크다
  let lo = -hi;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    if (f(m) > 0) hi = m; else lo = m;
  }
  const r = (lo + hi) / 2;
  const p = a + r;
  const q = b + p * r;
  const d = p * p - 4 * q;
  if (d >= 0) {
    const e = Math.sqrt(d);
    return [{ re: r, im: 0 }, { re: (-p + e) / 2, im: 0 }, { re: (-p - e) / 2, im: 0 }];
  }
  const w = Math.sqrt(-d) / 2;
  return [{ re: r, im: 0 }, { re: -p / 2, im: w }, { re: -p / 2, im: -w }];
}

/** s³ + a2·s² + a1·s + a0 의 루스표 1열 */
export const routhColumn = (a2: number, a1: number, a0: number): [number, number, number, number] => [1, a2, (a2 * a1 - a0) / a2, a0];

/** 0 을 빼고 이웃한 값의 부호가 바뀌는 횟수 */
export const signChanges = (col: readonly number[]): number =>
  col.filter((v) => Math.abs(v) > 1e-9).reduce((n, v, i, a) => n + (i > 0 && v * a[i - 1] < 0 ? 1 : 0), 0);
```

`src/visuals/math/control.ts`에 추가:
```ts
/** G(jω) = K / jω */
export function bodeIntegrator(K: number, w: number) {
  return { magDb: 20 * Math.log10(K / w), phaseDeg: -90 };
}
```
`control.test.ts`의 `보드선도` 묶음에 추가:
```ts
  it('적분요소 10/jω: ω=10 에서 0 dB, 10배마다 −20 dB, 위상 −90°', () => {
    expect(bodeIntegrator(10, 10).magDb).toBeCloseTo(0, 9);
    expect(bodeIntegrator(10, 1).magDb).toBeCloseTo(20, 9);
    expect(bodeIntegrator(10, 100).magDb).toBeCloseTo(-20, 9);
    expect(bodeIntegrator(10, 3).phaseDeg).toBe(-90);
  });
```

- [ ] **Step 2: 분수 글자**

`src/visuals/common/Frac.tsx`
```tsx
/** 분수 글자. (x, y) 는 가로줄의 가운데 */
export function Frac({ x, y, num, den, color = 'currentColor', fontSize = 14 }: {
  x: number; y: number; num: string; den: string; color?: string; fontSize?: number;
}) {
  const half = (Math.max(num.length, den.length) * fontSize * 0.55) / 2 + 3;
  return (
    <g>
      <text x={x} y={y - 5} fontSize={fontSize} textAnchor="middle" fill={color}>{num}</text>
      <line x1={x - half} y1={y} x2={x + half} y2={y} stroke={color} strokeWidth={1.4} />
      <text x={x} y={y + fontSize + 1} fontSize={fontSize} textAnchor="middle" fill={color}>{den}</text>
    </g>
  );
}
```

- [ ] **Step 2-1: 아래첨자 (검토 뒤 추가)**

`src/visuals/common/sub.tsx`
```tsx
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
```

`src/visuals/__tests__/sub.test.tsx`
```tsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { htmlSub, svgSub } from '../common/sub';
import { textBoxes, textProblems, textWidth } from './textBoxes';

const draw = (s: string) =>
  render(<svg viewBox="0 0 200 40"><text x={10} y={20} fontSize="12">{svgSub(s)}</text></svg>).container.querySelector('svg')!;
const spans = (svg: Element) => [...svg.querySelectorAll('tspan')];

describe('아래첨자', () => {
  it('_ 뒤 한 글자만 내린다', () => {
    const svg = draw('jX_sI');
    expect(svg.textContent).toBe('jXsI');
    expect(spans(svg).map((n) => [n.textContent, n.getAttribute('font-size')])).toEqual([['jX', null], ['s', '0.75em'], ['I', null]]);
  });
  it('중괄호는 여러 글자를 내린다', () => {
    const svg = draw('P_{c2} : P_o');
    expect(svg.textContent).toBe('Pc2 : Po');
    expect(spans(svg).filter((n) => n.hasAttribute('font-size')).map((n) => n.textContent)).toEqual(['c2', 'o']);
  });
  it('내린 만큼 되돌린다', () => {
    const drop = spans(draw('R_L + jX_L = 0')).reduce((y, n) => y + parseFloat(n.getAttribute('dy') ?? '0') * (n.hasAttribute('font-size') ? 0.75 : 1), 0);
    expect(drop).toBeCloseTo(0, 9);
  });
  it('아래첨자가 없으면 글자 그대로 둔다', () => {
    expect(svgSub('θ₁ = 30°')).toBe('θ₁ = 30°');
    expect(htmlSub('I₀ = 2')).toBe('I₀ = 2');
  });
  it('HTML 은 sub 로 바꾼다', () => {
    const { container } = render(<p>{htmlSub('R_L = R 에서 P_{max}')}</p>);
    expect(container.innerHTML).toBe('<p>R<sub>L</sub> = R 에서 P<sub>max</sub></p>');
  });
});

describe('글자 배치 검사와 아래첨자', () => {
  it('아래첨자는 0.75배 폭으로 재고, 아래로 더 내려온다', () => {
    const [box] = textBoxes(draw('P_{max}'));
    expect(box.x1 - box.x0).toBeCloseTo(textWidth('P', 12) + textWidth('max', 9), 9);
    expect(box.y1).toBeCloseTo(20 + 0.35 * 12, 9);
  });
  it('svgSub 로 만든 글자는 문제가 없고, 날것의 _ 와 글자 아래첨자는 걸린다', () => {
    expect(textProblems(draw('R_L = 1.00R'))).toEqual([]);
    const raw = (t: string) => textProblems(render(<svg viewBox="0 0 200 40"><text x={10} y={20}>{t}</text></svg>).container.querySelector('svg')!);
    expect(raw('R_L')).toHaveLength(1);
    expect(raw('s\u2098')).toHaveLength(1);
  });
});
```

`src/visuals/__tests__/textBoxes.ts`: 폭은 조각마다 재고(`font-size="0.75em"` 조각은 0.75배), 아래첨자가 있으면 상자 아래 끝을 `y + 0.35 × 글자 크기`로 둔다. `tspan` 규칙은 "x·y·dx로 자리를 따로 잡은 tspan"만 걸도록 바꾸고, `/[_{}\u2090-\u209C\u1D62-\u1D6A]/`가 글자에 남아 있으면 "아래첨자를 svgSub 로 쓰지 않은 글자"로 건다. 캡션·슬라이더·버튼 글자도 같은 정규식으로 본다(`textBoxes.test.tsx`).

부품에 넣기: `Figure`(문자열 캡션 → `htmlSub`), `Slider`(이름), `Seg`(버튼 글자), `Axes`(축 이름), `Arrow`(이름표), `HBar`(이름·값), `Frac`(분자·분모). `src/theme.css`에 `.viz sub, .seg sub { font-size: .75em; line-height: 0; }`를 더한다.

기존 도해의 표기: `Refraction` "E₁ₜ = E₂ₜ" → `E_{1t} = E_{2t}`, "D₁ₙ = D₂ₙ" → `D_{1n} = D_{2n}`, "ε₁E₁ₙ = ε₂E₂ₙ" → `ε₁E_{1n} = ε₂E_{2n}`; `WaveMedium` 슬라이더 `ε_s`, `μ_s`; `Phasor` `Q_c`, `θ₁`, `θ₂`, `V_{ab}`, `V_a`, `V_b`, `V_c`, `V_p`, `X_s`, `jX_sI`; `StepResponse` `ω_n`, `M_p`; `Bode` `ω_{gc}`, `ω_{pc}`. 송전선 도해는 Task 21, 회로·파형·토크 곡선은 Task 22에서 고친다.

- [ ] **Step 3: 새 도해 5종**

**`maxPower`** (`cc/MaxPower.tsx`, 360×290) — props `xl=-1`(X_L/X), `x=1`(X/R), focus `reactance | peak`
- 위(0~80): 간단한 회로. 전원(원, "V_g")과 직렬로 상자 "R + jX"(내부), 상자 "R_L + jX_L"(부하).
- 아래: box {x0: 44, x1: 330, y0: 108, y1: 244}, 가로 R_L/R 0~4(눈금 0, 1, 2, 3, 4), 세로 `P/P_{max}` 0~1.1(눈금 0, 0.5, 1). 얇은 기준 곡선 세 개: X_L = −X, 0, +X(xs = x(1 + 배수)). 곡선 끝에 이름 "X_L = −X", "X_L = 0", "X_L = +X".
- 지금 고른 X_L의 곡선은 굵게 겹쳐 그리고, 꼭짓점(r = `bestLoadRatio`)에 점과 아래로 내린 점선, "R_L = 1.00R". `reactance` 강조는 굵은 곡선과 회로의 두 리액턴스 상자, `peak` 강조는 꼭짓점·점선·글자.
- 조작: 슬라이더 `X_L / X` −2~2 (0.25). 캡션: 합이 0이면 `X_L = −X → 리액턴스 합 0 · R_L = R 에서 최대 P = V²/4R`, 아니면 `리액턴스 합 2.00X 가 남는다 → 아무리 맞춰도 P_{max} 의 62%`

**`twoWattmeter`** (`cc/TwoWattmeter.tsx`, 360×280) — props `w1=500, w2=300`, focus `P | Q | diff`
- 위: 막대 세 줄. "W₁" 500 W, "W₂" 300 W, "P" = W₁과 W₂를 이어 붙인 막대 800 W. W₁ 막대에서 W₂보다 긴 부분(W₁−W₂)을 빗금이나 테두리로 구분하고 "W₁ − W₂ = 200"이라고 적는다(`diff`). W₂가 더 크면 W₂ 막대에 표시하고 절댓값을 쓴다. 축척은 P가 220px.
- 아래: 전력 삼각형. 가로 P, 세로 Q = √3(W₁−W₂), 빗변 S. 글자 "P = 800 W", "Q = 346 var", "S = 872 VA", 각 "θ". 가로 200·세로 95 안에 들어가게 함께 줄인다. Q = 0이면 가로선만 그리고 Q 글자는 "Q = 0"으로 쓴다.
- 조작: 슬라이더 `W₁` 100~600 (50), `W₂` 0~600 (50). 캡션: `P = 500 + 300 = 800 W · Q = √3 × (500 − 300) = 346 var · cosθ = 0.92`

**`sequenceNetwork`** (`cc/SequenceNetwork.tsx`, 360×280) — props `z0=0.1, z1=0.2, z2=0.2`(pu), focus `series | I0 | Ig | Z0`
- 왼쪽(20~210): 세 대칭분 회로를 위에서 아래로 놓고 직렬로 잇는다. 정상분: 전원 E(원)와 상자 "Z₁", 역상분: 상자 "Z₂", 영상분: 상자 "Z₀". 한 고리로 이어진 도선에 같은 전류 화살표 "I₁ = I₂ = I₀"(한 방향으로 돌게).
- 오른쪽(240~340): 같은 길이의 화살표 세 개를 세로로 이어 붙인 "I₁", "I₂", "I₀"와, 옆에 전체 길이의 굵은 화살표 "I_g = 3I₀". 길이 = I₀ × 26px.
- 조작: 슬라이더 `영상 Z₀` 0.05~0.5 (0.05). 캡션: `I₀ = E/(Z₀+Z₁+Z₂) = 1/0.50 = 2.00 → I_g = 3I₀ = 6.00 (E = 1 기준)`

**`feedback`** (`cc/Feedback.tsx`, 360×270) — props `g?: [분자, 분모?]`, `h?: [분자, 분모?]`, `closed?`, `closedPos?`(모두 문자열 배열), `positive=false`, focus `G | H | loop | sum | result`
- 블록선도: R → 가산점(원, +와 −) → 상자 G → 분기점 → C, 아래로 돌아 상자 H를 지나 가산점으로. 상자 안에 G·H를 적는다(분모가 있으면 `<Frac>`).
- 아래 결과 줄: "C/R = G/(1 + GH) =" 다음에 결과 분수. 정궤환이면 가산점 부호가 +, 식이 "G/(1 − GH)", 결과는 `closedPos`.
- `loop` 강조: H를 지나는 되먹임 길 전체. `sum`: 가산점과 되먹임 부호.
- `g`가 없으면(개념 카드용) 숫자 모드: 슬라이더 `G` 1~50, `H` 0~2 (0.1). 결과는 `closedLoopGain`. null이면 "발산"이라고 쓴다.
- 조작: `<Seg>` 부궤환/정궤환. 캡션(문항): `부궤환: C/R = G/(1 + GH) = 10/(s+11)`, 정궤환 `정궤환: C/R = G/(1 − GH) = 10/(s−9)`. 숫자 모드: `C/R = 10/(1 + 10 × 1) = 0.91 · GH 가 크면 1/H 에 가까워진다`(H = 0이면 뒤 문장 없음)

**`polePlane`** (`cc/PolePlane.tsx`, 360×260) — props `a2=2, a1=3, K=3`, focus `routh | poles | axis`
- 왼쪽: s 평면. box {x0: 24, x1: 214, y0: 24, y1: 214}, 실수 −3~1, 허수 −2.5~2.5. 오른쪽 반면(실수 > 0)은 `--bad`로 옅게(불투명도 0.12) 칠하고 "불안정", 왼쪽에 "안정". 허수축은 굵게(`axis` 강조). 근은 × 표시(`poles` 강조는 크기와 굵기로, 오른쪽 근은 강조해도 `--bad` 그대로), 원점 "0".
- 오른쪽: 루스표 1열을 상자 4개로 세로로: "s³ 1", "s² 2", "s¹ (6−K)/2 = 1.5", "s⁰ K = 3". 양수는 `--ok`, 0은 `--warn`, 음수는 `--bad` 글자. `routh` 강조는 상자 테두리.
- 조작: 슬라이더 `K` −2~10 (0.5). 캡션: `K = 3 → 부호 변화 0번 · 세 근 모두 왼쪽 → 안정(0 < K < 6)`, K = 6 `K = 6 → s¹ 행이 0 · 허수축 근 ±j1.73 → 임계안정`, K = 0 `K = 0 → 원점에 근 → 임계안정`, 그 밖 `K = 8 → 부호 변화 2번 · 오른쪽 근 2개 → 불안정`

- [ ] **Step 4: 계단응답·보드선도 확장**

- `StepResponse`: `gain?: number`(기본 1). 1차계는 넘침이 없으므로 `order: 1`의 세로축은 0~1.2·gain, 눈금은 gain/5마다(2.5면 0, 0.5, …, 3), 가로축은 0~5τ, 눈금은 τ마다(0.5면 0, 0.5, …, 2.5). 곡선 = gain × `firstOrderStep`. 최종값 글자 "최종값 2.5". focus에 `curve`(곡선), `initial`(t = 0의 점과 "초기값 0") 추가. 캡션: `f(t) = 2.5(1 − e^(−t/0.50)) → t = ∞ 에서 2.5`. `gain`이 없을 때의 캡션과 2차계의 그림은 지금과 똑같아야 한다.
- `Bode`: `model: 'integrator'`, `K=10`. ω 0.1~1000, 이득 60~−60 dB, 위상 0~−180°(눈금 0, −90, −180; `Layout`에 위상 눈금 배열을 넣어 처리). 이득 직선, 위상은 −90° 수평선. 표시: ① ω = 1에서 10 사이 기울기 삼각형과 "−20 dB/dec"(`slope`), ② ω = K, 0 dB 점과 "ω = K 에서 0 dB"(`crossover`), ③ ω = 1 점과 "ω = 1: 20 dB"(`w1`). 슬라이더 `이득 K` 1~50. 캡션: `이득 = 20log(K/ω) · ω = 10 에서 0 dB · 위상은 항상 −90°`

- [ ] **Step 5: 페이저 도해의 글자 겹침 고치기**

글자 배치 검사를 기존 `phasor`에 걸면 다음이 걸린다. 고치고 `CHECKED_TYPES`에 `'phasor'`를 넣는다. 기본 상태와 문항에서 쓰는 상태의 그림 뜻은 바꾸지 않는다.
- `vi`: θ ≈ 0에서 "I"와 "Q"가 겹친다 → Q가 아주 짧을 때(세로 14px 미만)는 Q 글자를 숨긴다.
- `power`: 개선각 슬라이더가 θ₁에 가까울 때 "θ1"과 "S′"가 겹친다 → S′ 글자 자리를 옮긴다.
- `syncGen`: θ = 0에서 "V"와 "I", Xs가 작을 때 "V"와 "E"·"jXsI", θ ≈ −15°에서 "I"와 "jXsI"가 겹치고, θ = 60°에서 "I"가 화면 밖으로 나간다 → viewBox 높이를 280으로 늘리고, V 글자는 화살표 끝 위쪽, I 글자는 아래쪽에 두고, Xs = 0이면 jXsI 글자를 숨긴다. 그래도 겹치는 구간은 글자를 벡터의 반대쪽으로 옮긴다.

- [ ] **Step 6: 콘텐츠 연결**

`src/content/cc.ts`:

| 문항 | visual | 단계별 highlight (1 → 끝) |
|---|---|---|
| cc-q03 | `{ type: 'maxPower', props: { xl: -1 } }` | `{ focus: ['reactance'] }`, `{ focus: ['peak'] }`, `{ xl: 1, focus: ['reactance'] }` |
| cc-q07 | `{ type: 'twoWattmeter', props: { w1: 500, w2: 300 } }` | `{ focus: ['P'] }`, `{ focus: ['Q', 'diff'] }`, `{ focus: ['diff'] }` |
| cc-q09 | `{ type: 'sequenceNetwork', props: { z0: 0.1, z1: 0.2, z2: 0.2 } }` | `{ focus: ['series'] }`, `{ focus: ['Ig', 'I0'] }`, `{ focus: ['Z0', 'I0'] }` |
| cc-q13 | `{ type: 'feedback', props: { g: ['10', 's+1'], h: ['1'], closed: ['10', 's+11'], closedPos: ['10', 's−9'] } }` | `{ focus: ['loop'] }`, `{ focus: ['result'] }`, `{ focus: ['sum'] }` |
| cc-q14 | `{ type: 'stepResponse', props: { order: 1, tau: 0.5, gain: 2.5 } }` | `{ focus: ['curve'] }`, `{ focus: ['final'] }`, `{ focus: ['initial', 'final'] }` |
| cc-q17 | `{ type: 'polePlane', props: { K: 3 } }` | `{ focus: ['routh'] }`, `{ K: 6, focus: ['axis', 'poles'] }`, `{ K: 10, focus: ['poles', 'routh'] }` |
| cc-q18 | `{ type: 'bode', props: { model: 'integrator', K: 10 } }` | `{ focus: ['slope'] }`, `{ focus: ['crossover'] }`, `{ focus: ['w1'] }` |

- 개념 `cc-transfer`의 visual: `{ type: 'feedback' }` (지금 그림이 없다. 숫자 모드).
- `src/content/__tests__/verify-cc.test.ts`에서 위 일곱 문항의 `visual`이 `toBeNull()`인지 보던 줄을 지우고, 대신 cc-q07(`w1: 500, w2: 300`), cc-q09(`z0: 0.1, z1: 0.2, z2: 0.2`), cc-q17(`K: 3`), cc-q18(`model: 'integrator', K: 10`)의 props를 `toEqual`로 확인한다.

`SMOKE_CASES`에 추가:
```ts
  { type: 'maxPower' }, { type: 'maxPower', props: { xl: 1 } },
  { type: 'twoWattmeter' }, { type: 'twoWattmeter', props: { w1: 300, w2: 300 } }, { type: 'twoWattmeter', props: { w1: 200, w2: 500 } },
  { type: 'sequenceNetwork' },
  { type: 'feedback' }, { type: 'feedback', props: { g: ['10', 's+1'], h: ['1'], closed: ['10', 's+11'], closedPos: ['10', 's−9'] } }, { type: 'feedback', props: { positive: true } },
  { type: 'polePlane' }, { type: 'polePlane', props: { K: 6 } }, { type: 'polePlane', props: { K: -2 } },
  { type: 'stepResponse', props: { order: 1, tau: 0.5, gain: 2.5 } },
  { type: 'bode', props: { model: 'integrator', K: 10 } },
```
`CHECKED_TYPES`와 `NEW_TYPES`에 새 5종을, `CHECKED_TYPES`에 `phasor`를 더한다.

- [ ] **Step 7: 확인과 커밋**

Run: `npm test`, `npx tsc --noEmit` → 모두 통과, 출력에 경고 없음
새 도해와 바뀐 도해를 그림으로 뽑아 눈으로 본다(문항 7개의 기본·각 단계, 슬라이더 양 끝, 다크 1장).
```bash
git add src
git commit -m "feat: 회로이론·제어공학 도해 5종과 계단응답·보드선도 확장"
```

---

### Task 21: 전력공학 도해 10종

**Files:**
- Create: `src/visuals/math/pw.ts`
- Create: `src/visuals/pw/ConductorSpacing.tsx`, `LineDrop.tsx`, `PowerAngle.tsx`, `LossBars.tsx`, `DemandCurve.tsx`, `Arrester.tsx`, `DifferentialRelay.tsx`, `LightningGuard.tsx`, `Hydro.tsx`, `Rankine.tsx`
- Create(Test): `src/visuals/__tests__/pw.test.ts`
- Modify: `src/content/types.ts`, `src/visuals/registry.ts`, `src/content/pw.ts`, `src/visuals/TransmissionLine.tsx`(글자 표기만)
- Modify(Test): `src/visuals/__tests__/cases.ts`, `src/content/__tests__/figures.test.tsx`(`NEW_TYPES`), `src/content/__tests__/review-fixes-pw.test.ts`

**Interfaces:**
- Consumes (Task 19·20): `makeScale`, `<Axes>`, `<Seg>`, `<HBar>`, `svgSub`, `SMOKE_CASES`, `CHECKED_TYPES`, `NEW_TYPES`
- Produces: `math/pw.ts`, `VisualType` 추가: `'conductorSpacing' | 'lineDrop' | 'powerAngle' | 'lossBars' | 'demandCurve' | 'arrester' | 'differentialRelay' | 'lightningGuard' | 'hydro' | 'rankine'`

- [ ] **Step 1: 수학 헬퍼 (테스트 먼저)**

`src/visuals/__tests__/pw.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import {
  arresterVoltage, bellLoad, equivalentSpacing, hydroPower, spreadForTotal, spreadLoads, surgeWave, totalPeak, transferPower, voltageDrop,
} from '../math/pw';

describe('등가선간거리', () => {
  it('수평 2, 2, 4 m → 2.52 m', () => expect(equivalentSpacing(2, 2, 4)).toBeCloseTo(2.52, 2));
  it('정삼각형이면 간격 그대로', () => expect(equivalentSpacing(3, 3, 3)).toBeCloseTo(3, 12));
});

describe('전압강하', () => {
  it('100 A, 10 + j20 Ω, 역률 0.8 → 한 상 2,000 V, 선간 3,464 V', () => {
    const v = voltageDrop(100, 10, 20, 0.8);
    expect(v.ir).toBeCloseTo(800, 9);
    expect(v.ix).toBeCloseTo(1200, 9);
    expect(v.perPhase).toBeCloseTo(2000, 9);
    expect(Math.round(v.line)).toBe(3464);
  });
  it('역률 0.6 (cos 과 sin 을 바꾼 값) → 3,810 V', () => expect(Math.round(voltageDrop(100, 10, 20, 0.6).line)).toBe(3810));
  it('역률 1 이면 X 항이 없다', () => expect(voltageDrop(100, 10, 20, 1).ix).toBe(0));
});

describe('송전전력', () => {
  it.each([[30, 237.2], [60, 410.8], [90, 474.3]])('154 kV, 50 Ω, δ = %s° → %s MW', (d, mw) => {
    expect(transferPower(154, 154, 50, d)).toBeCloseTo(mw, 1);
  });
});

describe('하루 부하 곡선', () => {
  const peaks = [50, 30, 20];
  it('각 부하의 최대값은 자기 최대 시각에서 나온다', () => expect(bellLoad(9, { peak: 30, at: 9 })).toBe(30));
  it('모두 같은 시각이면 합성 최대 = 100', () => {
    const t = totalPeak(spreadLoads(peaks, 0));
    expect(t.value).toBeCloseTo(100, 9);
    expect(t.at).toBeCloseTo(14, 9);
  });
  it('시각 차를 벌리면 합성 최대가 80 이 되는 곳이 있다', () => {
    const d = spreadForTotal(peaks, 80);
    expect(d).toBeGreaterThan(2);
    expect(d).toBeLessThan(4);
    expect(totalPeak(spreadLoads(peaks, d)).value).toBeCloseTo(80, 3);
  });
});

describe('피뢰기', () => {
  it('서지 파형은 0 에서 시작하고 최대값이 1 이다', () => {
    expect(surgeWave(0)).toBe(0);
    expect(Math.max(...Array.from({ length: 601 }, (_, i) => surgeWave(i / 10)))).toBeCloseTo(1, 4);
  });
  it('방전개시전압을 넘지 않고, 방전한 뒤에는 제한전압 이하로 눌린다', () => {
    const v = Array.from({ length: 601 }, (_, i) => arresterVoltage(i / 10, 1.8, 0.72, 0.6));
    expect(Math.max(...v)).toBeLessThanOrEqual(0.72);
    expect(v[30]).toBeCloseTo(0.6, 9);
    expect(v[600]).toBeLessThan(0.6);
  });
  it('서지가 방전개시전압보다 낮으면 그대로 지나간다', () => {
    expect(arresterVoltage(5, 0.5, 0.72, 0.6)).toBeCloseTo(0.5 * surgeWave(5), 12);
  });
});

describe('수력 출력', () => {
  it('9.8 × 20 × 50 × 0.8 = 7,840 kW', () => {
    expect(hydroPower(20, 50)).toBeCloseTo(9800, 6);
    expect(hydroPower(20, 50, 0.8)).toBeCloseTo(7840, 6);
  });
});
```

`src/visuals/math/pw.ts`
```ts
const RAD = Math.PI / 180;
const ROOT3 = 1.732; // 시험 풀이에서 쓰는 값. 문항의 3,464 V·3,810 V 와 맞춘다.

/** 등가선간거리 */
export const equivalentSpacing = (d1: number, d2: number, d3: number): number => Math.cbrt(d1 * d2 * d3);

/** 3상 선로 전압강하 [V]. ir·ix 는 한 상에서 전압 방향(가로) 성분, line 은 선간전압으로 본 강하 */
export function voltageDrop(I: number, R: number, X: number, pf: number): { sin: number; ir: number; ix: number; perPhase: number; line: number } {
  const sin = Math.sqrt(1 - pf * pf);
  const ir = I * R * pf;
  const ix = I * X * sin;
  return { sin, ir, ix, perPhase: ir + ix, line: ROOT3 * (ir + ix) };
}

/** 송전전력 [MW] (선간전압 kV, 1선당 리액턴스 Ω, 상차각 도) */
export const transferPower = (Vs: number, Vr: number, X: number, deltaDeg: number): number => ((Vs * Vr) / X) * Math.sin(deltaDeg * RAD);

export interface DemandLoad { peak: number; at: number }

/** 종 모양 하루 부하 [kW]. t 와 at 은 시각(h) */
export const bellLoad = (t: number, { peak, at }: DemandLoad): number => peak * Math.exp(-(((t - at) / 4) ** 2));

/** 첫 수용가는 14시, 둘째는 d 시간 늦게, 셋째는 d 시간 일찍 최대가 된다 */
export const spreadLoads = (peaks: readonly number[], d: number): DemandLoad[] =>
  peaks.map((peak, i) => ({ peak, at: 14 + (i === 0 ? 0 : i === 1 ? d : -d) }));

/** 합성 최대전력과 그 시각 */
export function totalPeak(loads: readonly DemandLoad[]): { value: number; at: number } {
  let best = { value: 0, at: 0 };
  for (let i = 0; i <= 2400; i++) {
    const at = i / 100;
    const value = loads.reduce((s, l) => s + bellLoad(at, l), 0);
    if (value > best.value) best = { value, at };
  }
  return best;
}

/** 합성 최대가 target 이 되는 시각 차 d [h] (이분법). 시각 차를 벌릴수록 합성 최대는 줄어든다 */
export function spreadForTotal(peaks: readonly number[], target: number): number {
  let lo = 0;
  let hi = 10;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (totalPeak(spreadLoads(peaks, m)).value > target) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

const surgeRaw = (t: number) => Math.exp(-t / 40) - Math.exp(-t / 1.5);
const SURGE_PEAK_AT = Math.log(40 / 1.5) / (1 / 1.5 - 1 / 40);
/** 뇌서지 파형. t 는 μs, 최대값 1 */
export const surgeWave = (t: number): number => (t <= 0 ? 0 : surgeRaw(t) / surgeRaw(SURGE_PEAK_AT));

/** 피뢰기를 단 기기의 단자전압. 서지가 spark 에 닿으면 방전하고, 그 뒤로는 limit 이하로 눌린다. */
export function arresterVoltage(t: number, peak: number, spark: number, limit: number): number {
  const v = peak * surgeWave(t);
  if (peak < spark) return v;
  let lo = 0;
  let hi = SURGE_PEAK_AT;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (peak * surgeWave(m) < spark) lo = m; else hi = m;
  }
  return t < lo ? v : Math.min(v, limit);
}

/** 수력 출력 [kW] */
export const hydroPower = (Q: number, H: number, eta = 1): number => 9.8 * Q * H * eta;
```

- [ ] **Step 2: 도해 10종**

**`conductorSpacing`** (360×260) — props `layout='flat'`(`'flat' | 'triangle'`), `d=2`, focus `near | far | De`
- 위: `flat`이면 가로 완금(가로선)에 매달린 도체 세 개(간격 90px, 이름 a·b·c)와 치수선 "D₁ = 2 m", "D₂ = 2 m"(도체 바로 아래), "D₃ = 4 m"(더 아래, 양 끝 도체 사이). `triangle`이면 정삼각형 꼭짓점 세 도체와 세 변의 치수. 간격 값이 바뀌어도 그림 모양은 그대로다(모든 거리가 같은 비율로 커진다).
- 아래: 막대 네 줄 D₁, D₂, D₃, D_e(가장 긴 값이 200px, 값 표시). D_e는 `--ok`.
- 조작: `<Seg>` 수평 배치/정삼각형 배치, 슬라이더 `간격 D` 1~6 m (0.5). 캡션: `D_e = ∛(2 × 2 × 4) = 2.52 m = 1.26D` / `정삼각형 배치: D_e = D = 2 m`

**`lineDrop`** (360×290) — props `I=100, R=10, X=20, pf=0.8`, focus `IR | IX | e | V`
- 한 상의 페이저. 가로 기준은 수전단 전압 V_r. V_r은 길어서 중간을 끊어(`//`) 짧게 그린다: (20, 160) → (110, 160). 그 끝에서 IR 벡터(전류와 같은 방향, 아래로 θ 기울어짐), 이어서 jIX 벡터(IR에 수직, 90° 앞선 **오른쪽 위**), 원점에서 끝점까지 V_s 화살표. 축척은 0.07px/V로 고정한다(2,000 V = 140px. 역률 1이면 끝점이 위로 140px 올라가므로 이보다 크게 하면 화면을 벗어난다).
- 전류 I는 원점에서 오른쪽 아래로 짧은 화살표(60px, IR과 평행), 각 θ 표시(θ = 0이면 생략). V_s 선이 V_r 바로 위를 지나므로 "V_r"는 선 아래 x ≈ 95에 둔다.
- 아래: IR 끝은 역률 0.5에서 y = 221까지 내려오므로 막대는 그보다 아래인 y 232~240에 둔다. 꺾인 곳마다 세로 안내 점선을 내려 가로 성분을 막대로 이어 붙인다. 막대 아래(기준선 y ≈ 254)에 첫 막대는 이음매에 오른쪽 맞춤으로 "IRcosθ = 800 V"(`IR`), 둘째 막대는 이음매에서 왼쪽 맞춤으로 "IXsinθ = 1,200 V"(`IX`). 그 아래 y = 264에 전체 길이 치수선, y ≈ 281에 "한 상 2,000 V → 선간 √3 × 2,000 = 3,464 V"(`e`).
- `V` 강조: V_s, V_r 화살표와 글자.
- 조작: 슬라이더 `역률 cosθ` 0.5~1 (0.05). 캡션: `e = √3 × I(R cosθ + X sinθ) = √3 × 100 × (10×0.80 + 20×0.60) = 3,464 V`

**`powerAngle`** (360×250) — props `vs=154, vr=154, x=50, delta=30`, focus `curve | pmax | point`
- box {x0: 48, x1: 336, y0: 26, y1: 196}, 가로 δ 0~180°(눈금 0, 30, 60, 90, 120, 150, 180), 세로 P 0~600 MW(눈금 0, 200, 400, 600). 곡선 P = V_sV_r/X·sinδ.
- `pmax`: δ = 90° 점선과 "최대 474 MW"(가로 점선과 함께). `point`: 지금 δ의 점, 두 축으로 내린 점선, "237 MW". 90° 오른쪽은 옅게 칠하고 "불안정 영역".
- 조작: 슬라이더 `상차각 δ` 0~180°(5), `리액턴스 X` 40~100 Ω(5). 캡션: `P = 154 × 154/50 × sin30° = 237 MW · δ = 90° 에서 최대 474 MW`

**`lossBars`** (360×230) — props `n=2`, focus `V | I | loss`
- 세로 막대 세 묶음: "전압 V", "전류 I", "손실 3I²R". 묶음마다 처음(1, 회색)과 전압을 n배로 올린 뒤(n, 1/n, 1/n²) 막대 두 개, 막대 위에 값 "1", "2", "1/2" 대신 소수 "0.50"처럼 쓴다. 세로축 0~3.
- 조작: 슬라이더 `전압 배율 n` 1~3 (0.5). 캡션: `전압 2배 → 전류 1/2 = 0.50배 → 손실 0.50² = 0.25배 (같은 전력·역률)`

**`demandCurve`** (360×260) — props `peaks=[50, 30, 20], total=80`, focus `each | sum | peak`
- box {x0: 40, x1: 340, y0: 30, y1: 200}, 가로 0~24시(눈금 0, 6, 12, 18, 24), 세로 0~110 kW(눈금 0, 50, 100). 세 수용가 곡선(얇게, 꼭짓점에 "50", "30", "20")과 합성 곡선(굵게). 처음 시각 차는 `spreadForTotal(peaks, total)`.
- `each` 강조: 세 곡선과 꼭짓점 값. `sum`: 합성 곡선. `peak`: 합성 최대점과 "합성 최대 80 kW". 100 kW에 점선 "개별 최대의 합 100 kW".
- 조작: 슬라이더 `시각 차` 0~6시간 (0.1) → 합성 최대와 부등률이 바뀐다. 캡션: `부등률 = (50 + 30 + 20)/80 = 1.25 · 최대가 되는 시각이 어긋날수록 커진다`

**`arrester`** (360×260) — props `limit=0.6`(기준충격절연강도 BIL에 대한 비), focus `surge | spark | limit | bil`
- box {x0: 44, x1: 340, y0: 26, y1: 204}, 가로 시간 0~60 μs(눈금 0, 20, 40, 60), 세로 전압 0~2(BIL = 1, 눈금 0, 1, 2). 서지(최대 1.8, 점선, "들어온 서지"), 피뢰기를 단 단자전압(굵은 실선, `arresterVoltage`, 방전개시 = 제한전압 + 0.12), BIL 가로선(`--bad`, "기기 절연강도(BIL)"), 제한전압 가로선("제한전압"). 방전개시점에 점과 "방전개시".
- 제한전압 ≤ 1이면 제한전압과 BIL 사이를 `--ok`로 옅게 칠하고 "여유", > 1이면 BIL을 넘는 부분을 `--bad`로 옅게 칠하고 "절연 파괴".
- 조작: 슬라이더 `제한전압` 0.3~1.2 (0.05). 캡션: `제한전압 0.60 × BIL → 기기 절연강도보다 낮아 안전 · 낮을수록 좋다` / `제한전압이 BIL 보다 높다 → 기기 절연이 먼저 깨진다`

**`differentialRelay`** (360×260) — props `fault='internal'`(`'internal' | 'external'`), focus `ct | relay`
- 위: 전원(왼쪽) – CT₁ – 변압기(겹친 원 두 개) – CT₂ – 부하(오른쪽) 한 줄. CT는 도선을 감싼 작은 원. 고장 표시(번개 모양 또는 ×)는 `internal`이면 변압기 안, `external`이면 CT₂ 오른쪽 바깥.
- 아래: 두 CT의 2차 회로를 잇는 도선과 가운데 가지에 계전기 상자 "비율차동 계전기". 화살표와 값: 위쪽 도선 왼쪽 "i₁ = 5 A", 오른쪽 "i₂ = 5 A"(external) 또는 "i₂ = 1 A"(internal), 가운데 가지 "차전류 0 A" 또는 "차전류 4 A". 값은 같은 변압비로 환산한 것이라고 적는다("변압비로 환산한 값").
- 동작하면 계전기 상자를 `--bad`로 채우고 "동작 → 차단", 아니면 테두리만 두고 "동작 안 함".
- 조작: `<Seg>` 내부고장/외부고장. 캡션: `내부고장: i₁ 과 i₂ 가 달라 차전류 5 − 1 = 4 A → 동작` / `외부고장: 들어온 만큼 나가 차전류 5 − 5 = 0 → 동작하지 않는다`

**`lightningGuard`** (360×290, 개념 카드용) — props `part='groundWire'`(`'groundWire' | 'counterpoise' | 'arrester'`), focus는 쓰지 않아도 받는다
- 왼쪽: 철탑(가운데 x ≈ 110), 꼭대기에 가공지선, 완금에 전력선 두세 개, 꼭대기에서 아래로 벌어진 차폐각 점선(전력선이 그 안에 들어온다), 가공지선을 때리는 번개. 지표선 아래 철탑 밑동에서 좌우로 뻗은 매설지선.
- 오른쪽(x ≈ 290): 전력선에 이어진 변압기와, 그 바로 앞에 병렬로 선 피뢰기(대지로 접지).
- 고른 설비만 강조색과 굵은 선, 이름 글자는 셋 다 항상 보인다.
- 조작: `<Seg>` 가공지선/매설지선/피뢰기. 캡션: `가공지선: 직격뢰를 대신 맞아 전력선을 차폐한다 · 차폐각이 작을수록 보호율이 높다` / `매설지선: 철탑 접지저항을 낮춰 철탑에서 전력선으로 튀는 역섬락을 막는다` / `피뢰기: 기기 가까이에 달아 서지를 제한전압 이하로 누르고 속류를 끊는다`

**`hydro`** (360×270) — props `Q=20, H=50, eta=0.8`, focus `Q | H | theory | output`
- 위: 왼쪽 위 저수지(물을 `--cc`로 채움), 비스듬히 내려가는 수압관, 오른쪽 아래 수차·발전기(원 두 개 "수차", "발전기"), 방수로. 수면과 방수면 사이 세로 치수 "H = 50 m"(길이는 H × 1.1px), 수압관 옆 흐름 화살표 "Q = 20 m³/s".
- 아래: 막대 두 줄 "이론 출력 9.8QH" 9,800 kW(`theory`), "실제 출력 × η" 7,840 kW(`output`). 축척은 이론 출력이 190px.
- 조작: 슬라이더 `유효낙차 H` 20~100 m (5), `효율 η` 0.5~1 (0.05). 캡션: `P = 9.8QHη = 9.8 × 20 × 50 × 0.80 = 7,840 kW`

**`rankine`** (360×280, 개념 카드용) — props `cycle='basic'`(`'basic' | 'regen' | 'reheat'`)
- 상자 다섯 개를 고리로: 왼쪽 아래 "보일러", 왼쪽 위 "과열기", 오른쪽 위 "터빈"(오른쪽으로 벌어지는 사다리꼴) 옆에 "발전기", 오른쪽 아래 "복수기", 가운데 아래 "급수펌프". 화살표 방향: 급수펌프 → 보일러 → 과열기 → 터빈 → 복수기 → 급수펌프. 증기 길은 `--pw`, 물 길은 `--cc`.
- `regen`: 터빈 중간에서 뽑은 증기 길이 급수펌프와 보일러 사이의 "급수가열기" 상자로 간다(강조색). `reheat`: 터빈 중간에서 나온 증기가 "재열기" 상자를 거쳐 터빈 뒷부분으로 돌아간다(강조색).
- 조작: `<Seg>` 랭킨(기본)/재생/재열. 캡션: `급수펌프 → 보일러 → 과열기 → 터빈 → 복수기 → 다시 급수펌프` / `재생: 터빈에서 뽑은 증기(추기)로 급수를 데운다 → 복수기에 버리는 열이 준다` / `재열: 터빈 중간의 증기를 다시 데워 뒷부분에 보낸다 → 효율이 오르고 습분이 준다`

- [ ] **Step 3: 콘텐츠 연결**

`src/content/pw.ts`:

| 문항 | visual | 단계별 highlight (1 → 끝) |
|---|---|---|
| pw-q01 | `{ type: 'conductorSpacing', props: { layout: 'flat', d: 2 } }` | `{ focus: ['near', 'far'] }`, `{ focus: ['De'] }`, `{ focus: ['far', 'De'] }` |
| pw-q03 | `{ type: 'lineDrop', props: { I: 100, R: 10, X: 20, pf: 0.8 } }` | `{ focus: ['IR', 'IX'] }`, `{ focus: ['e'] }`, `{ focus: ['V', 'e'] }`, `{ pf: 0.6, focus: ['IR', 'IX'] }` |
| pw-q04 | `{ type: 'powerAngle', props: { vs: 154, vr: 154, x: 50, delta: 30 } }` | `{ focus: ['curve'] }`, `{ focus: ['pmax'] }`, `{ focus: ['point'] }`, `{ delta: 60, focus: ['point'] }` |
| pw-q11 | `{ type: 'arrester', props: { limit: 0.6 } }` | `{ focus: ['surge', 'limit'] }`, `{ focus: ['spark', 'limit'] }`, `{ limit: 1.15, focus: ['limit', 'bil'] }` |
| pw-q12 | `{ type: 'differentialRelay', props: { fault: 'internal' } }` | `{ focus: ['ct'] }`, `{ focus: ['relay'] }`, `{ fault: 'external', focus: ['ct', 'relay'] }` |
| pw-q14 | `{ type: 'demandCurve', props: { peaks: [50, 30, 20], total: 80 } }` | `{ focus: ['each', 'peak'] }`, `{ focus: ['peak'] }`, `{ focus: ['each'] }` |
| pw-q15 | `{ type: 'lossBars', props: { n: 2 } }` | `{ focus: ['V', 'I'] }`, `{ focus: ['loss'] }`, `{ focus: ['I', 'loss'] }` |
| pw-q16 | `{ type: 'hydro', props: { Q: 20, H: 50, eta: 0.8 } }` | `{ focus: ['Q', 'H'] }`, `{ focus: ['theory'] }`, `{ focus: ['output'] }` |

- 개념 `pw-protection`의 visual: `{ type: 'lightningGuard' }`, 개념 `pw-generation`의 visual: `{ type: 'rankine' }` (둘 다 지금 그림이 없다).
- `src/content/__tests__/review-fixes-pw.test.ts`의 "관련 없는 도해는 visual: null 로 끈다"(pw-q01, pw-q14)를 지우고, 대신 pw-q03(`I: 100, R: 10, X: 20, pf: 0.8`), pw-q14(`peaks: [50, 30, 20], total: 80`), pw-q16(`Q: 20, H: 50, eta: 0.8`)의 props를 `toEqual`로 확인한다.
- pw-q03의 풀이 4단계 문장과 그림이 맞는지 확인: 역률 0.6(sinθ 0.8)로 바꾸면 cos과 sin이 뒤바뀌어 3,810 V가 된다.
- 기존 송전선 도해(`TransmissionLine.tsx`)의 글자를 아래첨자로: `V_s`, `V_r`, `I_c`, `jX·I_c`, `I_n`, 캡션의 `V_r > V_s`, `|V_s|/|V_r|`, `P_s`, `I_s`. 자리와 그림은 바꾸지 않는다.

`SMOKE_CASES`에 추가:
```ts
  { type: 'conductorSpacing' }, { type: 'conductorSpacing', props: { layout: 'triangle', d: 3 } },
  { type: 'lineDrop' }, { type: 'lineDrop', props: { pf: 1 } },
  { type: 'powerAngle' }, { type: 'powerAngle', props: { delta: 120 } },
  { type: 'lossBars' }, { type: 'demandCurve' }, { type: 'demandCurve', props: { peaks: [40, 40, 40], total: 100 } },
  { type: 'arrester' }, { type: 'arrester', props: { limit: 1.15 } },
  { type: 'differentialRelay' }, { type: 'differentialRelay', props: { fault: 'external' } },
  ...['groundWire', 'counterpoise', 'arrester', 'unknown'].map((part) => ({ type: 'lightningGuard' as const, props: { part } })),
  { type: 'hydro' }, ...['basic', 'regen', 'reheat', 'unknown'].map((cycle) => ({ type: 'rankine' as const, props: { cycle } })),
```
`CHECKED_TYPES`에 10종 모두, `NEW_TYPES`에 문항에서 쓰는 8종(`lightningGuard`·`rankine` 제외)을 더한다.

- [ ] **Step 4: 확인과 커밋**

Run: `npm test`, `npx tsc --noEmit` → 모두 통과, 출력에 경고 없음
새 도해를 그림으로 뽑아 눈으로 본다(문항 8개의 기본·각 단계, 개념 카드 2개의 버튼별 모습, 슬라이더 양 끝, 다크 1장).
```bash
git add src
git commit -m "feat: 전력공학 도해 10종"
```

---

### Task 22: 전기기기 도해 8종 + 3상 정류의 점호각 + 토크 곡선 글자 정리

**Files:**
- Modify: `src/visuals/math/machine.ts`, `src/visuals/math/rectifier.ts`
- Create: `src/visuals/mc/WindingPaths.tsx`, `TorqueSpeed.tsx`, `SpeedLoad.tsx`, `SyncPoles.tsx`, `ShortCircuitRatio.tsx`, `OpenDelta.tsx`, `InductionPower.tsx`, `ConverterMap.tsx`
- Modify: `src/visuals/Waveform.tsx`(정류, 글자 표기), `src/visuals/TorqueSlip.tsx`(글자), `src/visuals/Circuit.tsx`(글자 표기만), `src/content/types.ts`, `src/visuals/registry.ts`, `src/content/mc.ts`
- Create(Test): `src/visuals/__tests__/sweep.tsx`(공통 도우미), `src/visuals/__tests__/mcLines.test.tsx`
- Modify(Test): `src/visuals/__tests__/machine.test.ts`, `src/visuals/__tests__/rectifier.test.ts`, `src/visuals/__tests__/fixes.test.tsx`, `src/visuals/__tests__/pwLines.test.tsx`, `src/visuals/__tests__/cases.ts`, `src/content/__tests__/figures.test.tsx`(`NEW_TYPES`), `src/content/__tests__/verify-mc.test.ts`

**Interfaces:**
- Consumes (Task 19·20): `makeScale`, `<Axes>`, `<Seg>`, `<HBar>`, `svgSub`, `SMOKE_CASES`, `CHECKED_TYPES`, `NEW_TYPES`
- Produces: `machine.ts`·`rectifier.ts`의 아래 함수, `Waveform` 정류 모드의 props `E?: number`와 focus `alpha`, `VisualType` 추가: `'windingPaths' | 'torqueSpeed' | 'speedLoad' | 'syncPoles' | 'shortCircuitRatio' | 'openDelta' | 'inductionPower' | 'converterMap'`

- [ ] **Step 1: 전기기기 수학 헬퍼 (테스트 먼저)**

`src/visuals/__tests__/machine.test.ts`에 추가(import에 새 이름 추가):
```ts
describe('직류기', () => {
  it('4극 500도체 0.01 Wb 1200 rpm: 중권 100 V, 파권 200 V', () => {
    expect(dcEmf(4, 500, 0.01, 1200, 4)).toBeCloseTo(100, 9);
    expect(dcEmf(4, 500, 0.01, 1200, 2)).toBeCloseTo(200, 9);
  });
  it('도체 1개의 기전력 × 한 회로의 도체 수 = 유기기전력', () => {
    expect(conductorEmf(4, 0.01, 1200)).toBeCloseTo(0.8, 12);
    expect(conductorEmf(4, 0.01, 1200) * (500 / 4)).toBeCloseTo(dcEmf(4, 500, 0.01, 1200, 4), 9);
  });
  it('10 kW, 1000 rpm → 95.5 N·m', () => expect(shaftTorque(10, 1000)).toBeCloseTo(95.5, 9));
  it('정격에서 속도 1, 부하가 가벼우면 직권만 크게 빨라진다', () => {
    expect(seriesSpeed(1)).toBeCloseTo(1, 12);
    expect(shuntSpeed(1)).toBeCloseTo(1, 12);
    expect(seriesSpeed(0.4)).toBeCloseTo(2.667, 3);
    expect(shuntSpeed(0.4)).toBeCloseTo(1.067, 3);
  });
});

describe('동기기', () => {
  it('동기속도', () => expect([2, 4, 6, 8].map((p) => syncSpeed(60, p))).toEqual([3600, 1800, 1200, 900]));
  it('단락비가 크면 변동률은 작고 최대출력은 크다', () => {
    const small = syncMachine(0.5);
    const large = syncMachine(2);
    expect(large.xs).toBe(0.5);
    expect(large.regulation).toBeCloseTo(0.36, 2);
    expect(small.regulation).toBeCloseTo(1.72, 2);
    expect(large.pmax).toBeCloseTo(2.72, 2);
    expect(small.pmax).toBeCloseTo(1.36, 2);
  });
  it('단자전압: 무부하에서 E, 정격전류에서 1', () => {
    for (const ks of [0.5, 1, 2]) {
      expect(terminalVoltage(ks, 0)).toBeCloseTo(syncMachine(ks).e, 12);
      expect(terminalVoltage(ks, 1)).toBeCloseTo(1, 9);
    }
  });
});

describe('변압기·유도기 출력', () => {
  it('V결선 √3 × 100 = 173.2 kVA', () => expect(openDeltaPower(100)).toBeCloseTo(173.2, 1));
  it('2차 입력 10 kW, 슬립 4 % → 동손 0.4, 출력 9.6', () => {
    const { copper, output } = inductionSplit(10, 0.04);
    expect(copper).toBeCloseTo(0.4, 12);
    expect(output).toBeCloseTo(9.6, 12);
  });
});
```

`src/visuals/math/machine.ts`에 추가:
```ts
/** 직류기 유기기전력 [V]. a 는 병렬회로수(중권 p, 파권 2) */
export const dcEmf = (p: number, Z: number, phi: number, N: number, a: number): number => (p * Z * phi * N) / (60 * a);
/** 전기자 도체 하나의 평균 기전력 [V] */
export const conductorEmf = (p: number, phi: number, N: number): number => (p * phi * N) / 60;
/** 축 토크 [N·m] */
export const shaftTorque = (kW: number, rpm: number): number => (9.55 * kW * 1000) / rpm;

/** 정격 전류(i = 1)의 속도를 1 로 한 속도. ra: 정격 전류에서 전기자 저항 강하의 비율 */
export const seriesSpeed = (i: number, ra = 0.1): number => (1 - ra * i) / ((1 - ra) * i);
export const shuntSpeed = (i: number, ra = 0.1): number => (1 - ra * i) / (1 - ra);

/** 동기속도 [rpm] */
export const syncSpeed = (f: number, p: number): number => (120 * f) / p;

/** 단락비 ks 인 비돌극 발전기(pu, 전기자 저항 무시)를 정격전류·지상 역률 pf 로 운전할 때 */
export function syncMachine(ks: number, pf = 0.8): { xs: number; e: number; regulation: number; pmax: number } {
  const xs = 1 / ks;
  const e = Math.hypot(1 + xs * Math.sqrt(1 - pf * pf), xs * pf);
  return { xs, e, regulation: e - 1, pmax: e / xs };
}

/** 여자를 그대로 두고 부하전류를 i(pu)로 했을 때의 단자전압(pu) */
export function terminalVoltage(ks: number, i: number, pf = 0.8): number {
  const { xs, e } = syncMachine(ks, pf);
  const sin = Math.sqrt(1 - pf * pf);
  return Math.sqrt(Math.max(0, e * e - (i * xs * pf) ** 2)) - i * xs * sin;
}

/** V결선 출력(단상 변압기 1대 용량 p1) */
export const openDeltaPower = (p1: number): number => Math.sqrt(3) * p1;

/** 유도전동기 2차 입력의 분배 */
export const inductionSplit = (p2: number, s: number): { copper: number; output: number } => ({ copper: s * p2, output: (1 - s) * p2 });
```

- [ ] **Step 2: 3상 정류에 점호각 (테스트 먼저)**

`src/visuals/__tests__/fixes.test.tsx`의 "정류 평균선 = 그려진 파형의 실제 평균"은 지금 3상에는 α 를 0 으로 넣어 본다. `single` 변수를 없애고 네 방식 모두 `alpha`를 그대로 넣게 바꾸고, 각도를 `[0, 20, 45, 60, 90, 110]`으로 늘린다.

`src/visuals/__tests__/rectifier.test.ts`에 추가(import에 `MAX_ALPHA` 추가):
```ts
describe('점호각을 준 3상 정류', () => {
  it('3상 전파 200 V: α = 0 → 270 V, 60° → 135 V, 120° → 0 V', () => {
    expect(averageDc('threeFull', 200, 0)).toBeCloseTo(270, 9);
    expect(averageDc('threeFull', 200, 60)).toBeCloseTo(135, 9);
    expect(averageDc('threeFull', 200, MAX_ALPHA.threeFull)).toBeCloseTo(0, 9);
  });
  it('3상 반파: 30° 까지는 cosα, 그 뒤로는 (1 + cos(α+30°))/√3', () => {
    expect(averageDc('threeHalf', 100, 30)).toBeCloseTo(117 * Math.cos(Math.PI / 6), 9);
    expect(averageDc('threeHalf', 100, 60)).toBeCloseTo(117 / Math.sqrt(3), 9);
    expect(averageDc('threeHalf', 100, MAX_ALPHA.threeHalf)).toBeCloseTo(0, 9);
  });
  it('α = 60° 인 3상 반파는 앞 상이 60° 에서 끝나고 90° 에 다음 상이 켜질 때까지 0', () => {
    const at = (deg: number) => rectifiedSample('threeHalf', (deg * Math.PI) / 180, 60);
    expect(at(59)).toBeGreaterThan(0);
    expect(at(75)).toBe(0);
    expect(at(91)).toBeCloseTo(Math.sin((91 * Math.PI) / 180), 9);
  });
});
```

`src/visuals/math/rectifier.ts` 바꿀 부분:
```ts
const RAD = Math.PI / 180;

/** 저항 부하에서 출력이 0 이 되는 점호각(도) */
export const MAX_ALPHA: Record<RectifierKind, number> = { half: 180, full: 180, threeHalf: 150, threeFull: 120 };

/** 저항 부하의 직류 평균전압. 3상은 전류가 끊기기 시작하는 점호각(반파 30°, 전파 60°)부터 식이 바뀐다. */
export function averageDc(kind: RectifierKind, E: number, alphaDeg = 0): number {
  const c = Math.cos(alphaDeg * RAD);
  switch (kind) {
    case 'half': return (0.45 * E * (1 + c)) / 2;
    case 'full': return (0.9 * E * (1 + c)) / 2;
    case 'threeHalf': return alphaDeg <= 30 ? 1.17 * E * c : (1.17 / Math.sqrt(3)) * E * (1 + Math.cos((alphaDeg + 30) * RAD));
    case 'threeFull': return alphaDeg <= 60 ? 1.35 * E * c : 1.35 * E * (1 + Math.cos((alphaDeg + 60) * RAD));
  }
}

/** 상전압 최대값 1 기준 출력 순시값(저항 부하). 3상의 α 는 자연 전류(轉流)점 θ = 30° 부터 잰다. */
export function rectifiedSample(kind: RectifierKind, theta: number, alphaDeg = 0): number {
  const a = alphaDeg * RAD;
  switch (kind) {
    case 'half': { const ph = mod(theta, TAU); return ph >= a && ph <= Math.PI ? Math.sin(ph) : 0; }
    case 'full': { const ph = mod(theta, Math.PI); return ph >= a ? Math.sin(ph) : 0; }
    case 'threeHalf': return Math.max(0, Math.sin(Math.PI / 6 + a + mod(theta - Math.PI / 6 - a, TAU / 3)));
    case 'threeFull': return Math.max(0, Math.sqrt(3) * Math.sin(Math.PI / 3 + a + mod(theta - Math.PI / 6 - a, Math.PI / 3)));
  }
}
```
`plottedAverage`는 3상에도 `alphaDeg`를 그대로 넘긴다.

`Waveform`의 정류 모드:
- 점호각 슬라이더를 네 방식 모두에 둔다. 최대는 단상 150, 3상 반파 150, 3상 전파 120. 방식을 바꾸면 지금 α를 새 최대로 자른다.
- 점호각 표시(focus `alpha`): 시작점(단상 θ = 0, 3상 θ = 30°)과 시작점 + α에 세로 점선, 그 사이에 가로 화살표와 "α". α = 0이면 그리지 않는다(단, `alpha`를 강조하면 시작점 점선과 "α = 0"을 그린다).
- `E?: number`를 주면 캡션이 전압 값이 된다: `Ed = 1.35 × 200 × cos60° = 135 V`(식이 바뀌는 구간은 `Ed = 1.35 × 200 × (1 + cos150°) = 36 V`처럼). 주지 않으면 지금처럼 E의 배수로 쓴다(3상에 α가 있으면 그 식으로).
- 3상 전파는 출력이 상전압의 √3배라 지금 자리에서는 "출력 3상전파" 글자가 파형과 평균선에 묻힌다. 정류 그래프를 통째로 아래로 옮겨(가로축 y ≈ 118) 글자가 늘 파형 위에 오게 한다.
- 가로축 숫자(0, π, 2π …)는 정류와 위상차 모드 모두에서 파형이 지나간다. 숫자를 그래프 맨 아래(음의 반파 아래)로 내리고, 가로축 눈금에서 숫자까지 옅은 세로선(`--line`)을 긋는다. 위상차 모드의 각도 글자("30°")도 −90~90° 어디서나 파형에 걸리지 않게 한다.
- 기존 테스트는 그대로 통과해야 하고, 문항 mc-q15의 파형·평균선·값도 그대로여야 한다(자리만 옮긴다).

- [ ] **Step 3: 새 도해 8종**

**`windingPaths`** (360×260) — props `p=4, Z=500, phi=0.01, N=1200, winding='lap'`(`'lap' | 'wave'`), focus `paths | E`
- 위쪽 가로선 "＋ 브러시", 아래쪽 가로선 "− 브러시". 그 사이에 병렬회로 a개(중권 a = p, 파권 a = 2)를 세로로 나란히. 회로마다 도체를 뜻하는 코일(작은 반원 줄) 또는 상자와 "125개", 아래에 "100 V". 회로가 4개든 2개든 전체 폭은 같다.
- 오른쪽 끝에 두 브러시 사이 전압 치수선 "E = 100 V"(`E`).
- 조작: `<Seg>` 중권 (a = p)/파권 (a = 2), 슬라이더 `회전수 N` 600~1800 rpm (100). 캡션: `도체 1개 pφN/60 = 0.80 V × 한 회로의 도체 500/4 = 125개 → E = 100 V`

**`torqueSpeed`** (360×250) — props `kw=10, rpm=1000`, focus `curve | point | unit`
- box {x0: 50, x1: 336, y0: 26, y1: 196}, 가로 회전수 400~2,000 rpm(눈금 500, 1000, 1500, 2000), 세로 토크 0~250 N·m(눈금 0, 100, 200). 출력이 일정할 때의 곡선 T = 9.55P/N(반비례), 지금 점과 두 축으로 내린 점선, "95.5 N·m"(`point`), 그 아래 "= 9.75 kg·m"(`unit`, 0.975P/N).
- 조작: 슬라이더 `회전수 N` 400~2,000 rpm (100). 캡션: `T = 9.55P/N = 9.55 × 10,000/1,000 = 95.5 N·m · 같은 출력이면 느릴수록 토크가 크다`

**`speedLoad`** (360×260) — props `load=1`, focus `series | shunt | danger`
- box {x0: 44, x1: 336, y0: 24, y1: 204}, 가로 부하전류 0~1.5(정격 = 1, 눈금 0, 0.5, 1, 1.5), 세로 속도 0~4(정격 = 1, 눈금 0, 1, 2, 3, 4). 직권 곡선(`seriesSpeed`, 반비례), 분권 곡선(`shuntSpeed`, 거의 수평), 곡선 이름. 속도 2.5 위쪽을 `--bad`로 옅게 칠하고 "위험속도"(`danger`).
- 지금 부하의 두 점. 직권 점이 세로 범위를 넘으면 위쪽 가장자리에 위로 향한 화살표로 그린다.
- 조작: 슬라이더 `부하전류` 0.1~1.5 (0.1). 캡션: `부하 0.4배 → 직권 2.67배 · 분권 1.07배 속도 · 직권은 가벼울수록 폭주한다`

**`syncPoles`** (360×270) — props `p=4, f=60`, focus `poles | cycles | speed`
- 왼쪽 위: 회전자(원)에 자극 p개를 번갈아 N(`--bad`)·S(`--accent` 대신 `--cc`)로, 바깥에 고정자 고리와 회전 화살표. 오른쪽 위: 한 바퀴 동안의 유도전압 파형(p/2 주기)과 "한 바퀴 = 2주기".
- 아래: 막대 네 줄 "2극 3,600", "4극 1,800", "6극 1,200", "8극 900"(rpm). 지금 극수의 막대만 진하게.
- 조작: `<Seg>` 2극/4극/6극/8극, `<Seg>` 50 Hz/60 Hz. 캡션: `N_s = 120f/p = 120 × 60/4 = 1,800 rpm · 한 바퀴에 극쌍 수만큼(2주기) 전압이 생긴다`

**`shortCircuitRatio`** (360×290) — props `ks=1`, focus `zs | regulation | pmax`
- 위: box {x0: 44, x1: 336, y0: 24, y1: 134}, 가로 부하전류 0~1.2(정격 = 1), 세로 단자전압 0~3(정격 = 1). 여자를 그대로 둔 단자전압 곡선(`terminalVoltage`). 단락비 1의 곡선을 얇은 점선으로 함께 그린다. 모든 곡선은 정격점 (1, 1)을 지난다. 전류 0에서 정격전압 1부터 무부하 전압까지 세로 화살표 "변동률"(`regulation`).
- 아래: 막대 세 줄. "동기임피던스" 1/ks pu(`zs`, 최대 2가 180px), "전압변동률" %(`regulation`, 최대 172%가 180px), "최대출력" 배(`pmax`, 최대 2.72가 180px). 막대마다 단락비 1일 때의 위치에 가는 세로 눈금을 둔다.
- 조작: 슬라이더 `단락비 K_s` 0.5~2 (0.1). 캡션: `단락비 2.0 → Z_s = 1/2.0 = 0.50 pu · 변동률 36% · 최대출력 2.72배 (역률 0.8 지상, 저항 무시)`

**`openDelta`** (360×260) — props `p1=100, mode='V'`(`'V' | 'delta'`), focus `V | delta | sum2`
- 위: 삼각형으로 이은 변압기 세 대(변마다 코일 기호와 "100 kVA"). `V`이면 한 변을 회색 점선으로 두고 "고장".
- 아래: 막대 세 줄 "Δ결선(3대)" 300(`delta`), "2대 용량 합" 200(`sum2`), "V결선 출력" 173.2 kVA(`V`). 축척은 3P₁이 200px.
- 조작: `<Seg>` V결선/Δ결선, 슬라이더 `1대 용량` 50~200 kVA (10). 캡션: `V결선 √3 × 100 = 173.2 kVA · 이용률 173.2/200 = 86.6% · 출력비 173.2/300 = 57.7%` / `Δ결선 3 × 100 = 300 kVA`

**`inductionPower`** (360×230) — props `p2=10, s=0.04`, focus `P2 | Pc2 | Po`
- 전력 흐름 띠(폭이 전력에 비례, P₂ = 100px). 왼쪽 "2차 입력 P₂ = 10 kW"가 오른쪽으로 가다가, 아래로 갈라지는 "2차 동손 sP₂ = 0.4 kW"(`--bad`, 폭은 최소 3px)와 오른쪽으로 계속 가는 "기계적 출력 (1−s)P₂ = 9.6 kW"(`--ok`)로 나뉜다. 끝은 화살촉 모양.
- 조작: 슬라이더 `슬립 s` 0~0.3 (0.01). 캡션: `P₂ : P_{c2} : P_o = 1 : 0.04 : 0.96 → 10 = 0.4 + 9.6 kW`

**`converterMap`** (360×240) — props `pick='inverter'`(`'converter' | 'inverter' | 'chopper' | 'cyclo'`), focus 같은 네 이름
- 왼쪽 원 "교류 AC"(안에 사인파), 오른쪽 원 "직류 DC"(안에 수평선). 화살표 네 개: AC→DC 위쪽 "컨버터(정류기)", DC→AC 아래쪽 "인버터", DC에서 자기에게 도는 고리 "초퍼", AC에서 자기에게 도는 고리 "사이클로컨버터". 강조할 것은 focus가 있으면 focus, 없으면 `pick`. 나머지는 `--muted`.
- 조작: `<Seg>` 네 장치. 캡션: `인버터: 직류 → 교류 (전동기 속도 제어, 태양광)`, `컨버터: 교류 → 직류 (정류기)`, `초퍼: 직류 → 크기가 다른 직류`, `사이클로컨버터: 교류 → 주파수가 다른 교류`

- [ ] **Step 4: 토크 곡선의 글자 겹침 고치기**

글자 배치 검사를 기존 `torqueSlip`에 걸면 슬라이더 끝에서 다음이 걸린다. 고치고 `CHECKED_TYPES`에 넣는다. 기본 상태와 문항 상태의 그림 뜻은 바꾸지 않는다.
- r₂ = 0.05: "s_m = r₂/x = 0.05"가 오른쪽으로 나간다 → 글자를 그래프 안으로 끌어온다.
- r₂ ≥ 0.88: "Tmax"와 "기동토크"가 겹친다 → 한쪽 글자를 점 위쪽으로.
- 운전 슬립이 0, 0.5 부근, 0.9 이상일 때 "운전점"이 "s = 0 (동기)", "Tmax", "기동토크"와 겹친다 → 운전점 글자를 점 위쪽에 두거나 겹칠 때만 옮긴다.
- "Tmax"는 기본 상태에서도 곡선이 지나가고, r₂가 작거나 클 때 "운전점"과 "기동토크"도 그렇다. 세 글자 모두 두 슬라이더 어디서나 지금 곡선, r₂ = 0.2 기준 곡선, 점선, 이동 화살표에 걸리지 않는 자리에 둔다. 후보 자리를 차례로 보고 빈 곳을 고르면 된다(`Phasor.tsx`의 `spotPicker`가 그렇게 한다. 함께 쓰려면 `common/`으로 옮긴다).

기존 도해의 글자도 아래첨자로 바꾼다(자리와 그림은 그대로): `TorqueSlip` `s_m`, `T_{max}`; `Circuit` `X_L`, `X_C`, `V_L`, `V_p`, `I_L`, `I_p`, `I_a`, `I_f`, `E_a`, `R_a`, `R_f`(이름표와 캡션 모두); `Waveform` `V_m`, `E_d`, `I_{max}`, `f₀`. `src/visuals/__tests__/labels.test.tsx`처럼 글자를 찾는 테스트는 `textContent`로 비교하도록 맞춘다.

**선 검사.** `pwLines.test.tsx`의 `sweep`·`steps`를 `src/visuals/__tests__/sweep.tsx`로 옮겨 함께 쓴다. `mcLines.test.tsx`에서 새 8종과 `torqueSlip`, `waveform`(정류 네 방식, 위상차)을 슬라이더 전체 범위, 버튼마다, 강조가 있을 때와 없을 때 `lineProblems`로 본다. 슬라이더가 둘이면 하나씩 움직이되 다른 하나는 처음·가운데·끝에 둔다. `lineProblems`가 정말 잡는지 보는 테스트도 하나 더한다(점선이 글자를 지나는 SVG → 1개, 비켜 있으면 0개).

- [ ] **Step 5: 콘텐츠 연결**

`src/content/mc.ts`:

| 문항 | visual | 단계별 highlight (1 → 끝) |
|---|---|---|
| mc-q01 | `{ type: 'windingPaths', props: { p: 4, Z: 500, phi: 0.01, N: 1200 } }` | `{ focus: ['paths'] }`, `{ focus: ['E'] }`, `{ winding: 'wave', focus: ['paths', 'E'] }` |
| mc-q02 | `{ type: 'torqueSpeed', props: { kw: 10, rpm: 1000 } }` | `{ focus: ['curve'] }`, `{ focus: ['point'] }`, `{ focus: ['unit'] }` |
| mc-q03 | `{ type: 'speedLoad', props: { load: 1 } }` | `{ focus: ['series'] }`, `{ load: 0.4, focus: ['series', 'danger'] }`, `{ load: 1.5, focus: ['series'] }` |
| mc-q04 | `{ type: 'syncPoles', props: { p: 4, f: 60 } }` | `{ focus: ['poles', 'cycles'] }`, `{ focus: ['speed'] }`, `{ p: 6, focus: ['poles', 'speed'] }` |
| mc-q06 | `{ type: 'shortCircuitRatio', props: { ks: 1 } }` | `{ ks: 2, focus: ['zs'] }`, `{ ks: 2, focus: ['regulation', 'pmax'] }`, `{ ks: 2, focus: ['regulation'] }` |
| mc-q10 | `{ type: 'openDelta', props: { p1: 100 } }` | `{ focus: ['V'] }`, `{ focus: ['V', 'delta'] }`, `{ focus: ['sum2', 'V'] }` |
| mc-q13 | `{ type: 'inductionPower', props: { p2: 10, s: 0.04 } }` | `{ focus: ['P2', 'Pc2', 'Po'] }`, `{ focus: ['Po'] }`, `{ focus: ['Pc2'] }` |
| mc-q16 | `{ type: 'waveform', props: { mode: 'rectifier', rectifier: 'threeFull', alphaDeg: 60, E: 200 } }` | `{ focus: ['average'] }`, `{ focus: ['average', 'alpha'] }`, `{ alphaDeg: 0, focus: ['average', 'alpha'] }` |
| mc-q17 | `{ type: 'converterMap' }` | `{ focus: ['inverter'] }`, `{ focus: ['converter', 'chopper', 'cyclo'] }` |

- `src/content/__tests__/verify-mc.test.ts`에서 mc-q01·mc-q10의 `visual`이 `toBeNull()`인지 보던 두 줄(과 그 위 설명 줄)을 지우고, 대신 mc-q01(`p: 4, Z: 500, phi: 0.01, N: 1200`), mc-q10(`p1: 100`), mc-q13(`p2: 10, s: 0.04`), mc-q16(`rectifier: 'threeFull', alphaDeg: 60, E: 200`)의 props를 확인한다.
- `converterMap`은 기본 그림이 이미 `pick`(인버터)을 강조하므로, 1단계 강조가 그림을 바꾸도록 mc-q17의 props를 `{ pick: 'none' }`으로 준다(모르는 값이면 아무것도 강조하지 않고 캡션은 `입력과 출력의 종류로 이름이 정해진다`).

`SMOKE_CASES`에 추가:
```ts
  { type: 'windingPaths' }, { type: 'windingPaths', props: { winding: 'wave' } }, { type: 'torqueSpeed' },
  ...[0.1, 1, 1.5].map((load) => ({ type: 'speedLoad' as const, props: { load } })),
  ...[2, 8].map((p) => ({ type: 'syncPoles' as const, props: { p, f: 50 } })),
  ...[0.5, 2].map((ks) => ({ type: 'shortCircuitRatio' as const, props: { ks } })),
  { type: 'openDelta' }, { type: 'openDelta', props: { mode: 'delta', p1: 200 } },
  { type: 'inductionPower' }, { type: 'inductionPower', props: { s: 0 } },
  ...['converter', 'inverter', 'chopper', 'cyclo', 'none'].map((pick) => ({ type: 'converterMap' as const, props: { pick } })),
  { type: 'waveform', props: { mode: 'rectifier', rectifier: 'threeFull', alphaDeg: 60, E: 200 } },
  { type: 'waveform', props: { mode: 'rectifier', rectifier: 'threeHalf', alphaDeg: 90, E: 100 } },
```
`CHECKED_TYPES`와 `NEW_TYPES`에 새 8종을, `CHECKED_TYPES`에 `torqueSlip`을 더한다.

- [ ] **Step 6: 확인과 커밋**

Run: `npm test`, `npx tsc --noEmit` → 모두 통과, 출력에 경고 없음
새 도해와 바뀐 도해를 그림으로 뽑아 눈으로 본다(문항 9개의 기본·각 단계, 정류 네 방식의 α 0·30·60·90, 토크 곡선 슬라이더 양 끝, 다크 1장).
```bash
git add src
git commit -m "feat: 전기기기 도해 8종과 3상 정류의 점호각"
```

---

### Task 23: 전기설비기술기준 도해 8종

**Files:**
- Create: `src/visuals/math/kec.ts`
- Create: `src/visuals/kec/VoltageClass.tsx`, `WireColors.tsx`, `ConductorSize.tsx`, `PeSize.tsx`, `InsulationTest.tsx`, `TestVoltage.tsx`, `GuyWire.tsx`, `PoleDepth.tsx`
- Create(Test): `src/visuals/__tests__/kec.test.ts`
- Modify: `src/theme.css`(전선·구리 색 토큰), `src/visuals/Grounding.tsx`(깊이 치수·글자 자리), `src/content/types.ts`, `src/visuals/registry.ts`, `src/content/kec.ts`, `src/content/subjects.ts`
- Modify(Test): `src/visuals/__tests__/cases.ts`, `src/content/__tests__/figures.test.tsx`(`NEW_TYPES`), `src/content/__tests__/verify-kec.test.ts`, `src/features/__tests__/subjects.test.tsx`

**Interfaces:**
- Consumes (Task 19·20): `makeScale`, `<Axes>`, `<Seg>`, `<HBar>`, `svgSub`, `SMOKE_CASES`, `CHECKED_TYPES`, `NEW_TYPES`
- Produces: `math/kec.ts`, `VisualType` 추가: `'voltageClass' | 'wireColors' | 'conductorSize' | 'peSize' | 'insulationTest' | 'testVoltage' | 'guyWire' | 'poleDepth'`

수치와 용어는 Step 0을 마친 `src/content/kec.ts`의 표·풀이와 한 글자도 다르면 안 된다. 다르게 보이는 값을 찾으면 고치지 말고 보고한다.

- [ ] **Step 0: 내용을 현행 조문에 맞추기 (따로 커밋)**

지금까지의 내용은 2022년 11월 개정까지 대조한 것이다. 국가법령정보센터의 현행 원문(KEC 공고 제2025-227호, 2026-01-05 시행 · 전기설비기술기준 고시 제2025-18호)과 다시 대조해 보니 정답은 모두 그대로이고 아래가 달라졌다.

| 조항 | 현행 | 고치는 곳 |
|---|---|---|
| 121.2 | L2 검은색, N 파란색 (2023년 10월 전에는 흑색, 청색) | kec-voltage, q03 보기 |
| 142.2 | 접지극은 동결 깊이를 고려한다. 0.75 m 는 고압 이상 설비와 변압기 중성점 접지(142.5)의 접지극에 걸린다 | kec-earthing-conductor, q08 |
| 142.3.1 | 접지도체 최소 단면적은 구리 저압 6·고압 이상 16 mm², 철 50 mm², 알루미늄 금지. "큰 고장전류가 흐르지 않는 경우"라는 조건은 2025-12-30 개정에서 없어졌다. 제4의 "고압·특고압 전기설비용 6 mm² 이상 연동선" 문구는 남아 있다 | kec-earthing-conductor 의 표 두 개와 함정, q06, q07 |
| 132 | 전로의 × 1.5, × 0.92 줄에는 최저 500 V 가 없다. 500 V 는 회전기(133)·변압기(135)·기구(136) 시험의 조건이다 | kec-insulation, q11 |
| 기술기준 제52조 | "FELV를 포함한 500 V 이하" (2025-06-04) | kec-insulation, q10 |
| 203.4 | IT 계통의 중성선은 둘 수도, 두지 않을 수도 있다 | kec-earthing-system 의 표 |
| 331.11, 334.6 | 지선 → 지지선, 이격거리 → 간격 | kec-support, kec-underground, q16 |

옛 용어는 기출에 그대로 나오므로 카드마다 한 번씩 풀이로만 남긴다. 바꿀 문장과 테스트는 스크립트 하나에 모두 들어 있다(복사본에서 돌려 콘텐츠 테스트 통과를 확인했다). 저장소 루트에서 한 번 실행한다. 바꿀 문장이 정확히 한 번씩 있지 않으면 아무것도 쓰지 않고 멈추니, 그때는 고치지 말고 보고한다.

```bash
python .superpowers/sdd/00-overview/task-23-kec-text.py
npx vitest run src/content src/features/__tests__/subjects.test.tsx
git diff
git add src && git commit -m "fix: 기술기준 내용을 2026년 1월 시행 KEC 원문에 맞춤"
```
`git diff`는 처음부터 끝까지 읽는다. 표의 조항과 다른 수치나 어색한 문장이 있으면 보고한다.

- [ ] **Step 1: 규정 수치 헬퍼 (테스트 먼저)**

`src/visuals/__tests__/kec.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { nextStandardSize, peMinSize, poleDepth, voltageClassOf, WITHSTAND, withstandTest } from '../math/kec';

describe('전압의 구분 (KEC 111.1)', () => {
  it.each([
    ['ac', 1000, '저압'], ['ac', 1001, '고압'], ['ac', 7000, '고압'], ['ac', 7001, '특고압'],
    ['dc', 1500, '저압'], ['dc', 1501, '고압'], ['dc', 7000, '고압'], ['dc', 22900, '특고압'],
  ] as const)('%s %s V → %s', (kind, v, cls) => {
    expect(voltageClassOf(kind, v)).toBe(cls);
  });
});

describe('보호도체 최소 단면적 (KEC 142.3.2)', () => {
  it.each([[10, 10], [16, 16], [25, 16], [35, 16], [50, 25], [70, 35], [95, 47.5], [120, 60]])('선도체 %s → %s mm²', (s, pe) => {
    expect(peMinSize(s)).toBe(pe);
  });
  it('계산값이 규격에 없으면 바로 위 규격', () => {
    expect([25, 35, 47.5, 60].map(nextStandardSize)).toEqual([25, 35, 50, 70]);
  });
});

describe('절연내력 시험전압 (KEC 132)', () => {
  it.each([
    [6.9, 'none', 'upTo7', 10.35], [22.9, 'multi', 'multi', 21.068], [22.9, 'none', 'upTo60', 28.625], [66, 'none', 'over60', 82.5],
    [154, 'grounded', 'over60Grounded', 169.4], [154, 'direct', 'over60Direct', 110.88],
    [345, 'directStation', 'station170', 220.8], [345, 'direct', 'over60Direct', 248.4],
  ] as const)('%s kV %s → %s, %s kV', (kv, g, row, value) => {
    const t = withstandTest(kv, g);
    expect(t.row).toBe(row);
    expect(t.value).toBeCloseTo(value, 9);
    expect(t.byMin).toBe(false);
  });
  it('배수를 곱한 값이 최저 시험전압보다 작으면 최저값', () => {
    expect(withstandTest(7.5, 'none')).toEqual({ row: 'upTo60', value: 10.5, byMin: true });
    expect(withstandTest(66, 'grounded')).toEqual({ row: 'over60Grounded', value: 75, byMin: true });
  });
  it('7 kV 이하 전로에는 최저 시험전압이 없다 (500 V 는 회전기·변압기·기구를 시험할 때의 조건)', () => {
    const t = withstandTest(0.3, 'none');
    expect(t.value).toBeCloseTo(0.45, 9);
    expect(t.byMin).toBe(false);
  });
  it('표는 배수가 큰 것부터 적혀 있다', () => {
    const k = Object.values(WITHSTAND).map((r) => r.k);
    expect(k).toEqual([...k].sort((a, b) => b - a));
  });
});

describe('전주 매설 깊이 (KEC 331.7)', () => {
  it.each([
    [12, 'light', 2], [15, 'light', 2.5], [16, 'light', 2.5], [18, 'light', 2.8], [20, 'light', 2.8],
    [15, 'heavy', 2.8], [16, 'heavy', 2.8], [20, 'heavy', 2.8],
  ] as const)('전장 %s m, %s → %s m', (len, load, d) => {
    expect(poleDepth(len, load)).toBeCloseTo(d, 9);
  });
  it('14 m, 6.8 kN 초과 → 14/6 + 0.3', () => expect(poleDepth(14, 'heavy')).toBeCloseTo(2.633, 3));
  it('정해진 구간 밖은 null', () => {
    expect(poleDepth(12, 'heavy')).toBeNull();
    expect(poleDepth(21, 'light')).toBeNull();
  });
});
```

`src/visuals/math/kec.ts`
```ts
export type VoltageClass = '저압' | '고압' | '특고압';

/** KEC 111.1 전압의 구분 */
export function voltageClassOf(kind: 'ac' | 'dc', volts: number): VoltageClass {
  if (volts <= (kind === 'ac' ? 1000 : 1500)) return '저압';
  return volts <= 7000 ? '고압' : '특고압';
}

/** KEC 142.3.2 보호도체 최소 단면적 [mm²] (선도체와 같은 재질) */
export const peMinSize = (s: number): number => (s <= 16 ? s : s <= 35 ? 16 : s / 2);

const STANDARD_SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
/** 계산값 이상인 가장 작은 공칭 단면적 [mm²] */
export const nextStandardSize = (s: number): number => STANDARD_SIZES.find((v) => v >= s - 1e-9) ?? s;

/** KEC 132 전로의 절연내력. k: 최대사용전압에 곱하는 배수, min: 최저 시험전압 [kV](없으면 0). 배수가 큰 것부터 */
export const WITHSTAND = {
  upTo7: { name: '7 kV 이하', k: 1.5, min: 0 },
  upTo60: { name: '7 kV 초과 60 kV 이하', k: 1.25, min: 10.5 },
  over60: { name: '60 kV 초과 비접지식', k: 1.25, min: 0 },
  over60Grounded: { name: '60 kV 초과 접지식', k: 1.1, min: 75 },
  multi: { name: '25 kV 이하 다중접지식', k: 0.92, min: 0 },
  over60Direct: { name: '60 kV 초과 직접접지식', k: 0.72, min: 0 },
  station170: { name: '170 kV 초과 발·변전소', k: 0.64, min: 0 },
} as const;
export type WithstandRow = keyof typeof WITHSTAND;
/** none: 비접지 등, grounded: 접지식, multi: 다중접지식, direct: 직접접지식, directStation: 직접접지식 발·변전소 */
export type NeutralGrounding = 'none' | 'grounded' | 'multi' | 'direct' | 'directStation';

/** 절연내력 시험전압 [kV] */
export function withstandTest(kv: number, g: NeutralGrounding): { row: WithstandRow; value: number; byMin: boolean } {
  const row: WithstandRow =
    kv <= 7 ? 'upTo7'
    : kv <= 25 && g === 'multi' ? 'multi'
    : kv <= 60 ? 'upTo60'
    : kv > 170 && g === 'directStation' ? 'station170'
    : g === 'direct' || g === 'directStation' ? 'over60Direct'
    : g === 'none' ? 'over60'
    : 'over60Grounded';
  const { k, min } = WITHSTAND[row];
  const raw = kv * k;
  return { row, value: Math.max(raw, min), byMin: raw < min };
}

/** 설계하중. light: 6.8 kN 이하, heavy: 6.8 kN 초과 9.8 kN 이하(철근콘크리트주) */
export type PoleLoad = 'light' | 'heavy';

/** KEC 331.7 전주 매설 깊이 [m] (연약 지반이 아닌 곳). 정해진 구간 밖이면 null */
export function poleDepth(len: number, load: PoleLoad): number | null {
  if (load === 'light') return len <= 15 ? len / 6 : len <= 16 ? 2.5 : len <= 20 ? 2.8 : null;
  if (len < 14 || len > 20) return null;
  return (len <= 15 ? len / 6 : 2.5) + 0.3;
}
```

- [ ] **Step 2: 색 토큰**

`src/theme.css`의 `:root`에 추가(다크에서도 같은 값을 쓴다. 전선 색은 실제 피복 색이다):
`--wire-black: #1d2330; --wire-blue: #1c7ed6; --wire-green: #2f9e44; --wire-yellow: #ffd43b; --copper: #c97b4a;`

- [ ] **Step 3: 새 도해 8종**

**`voltageClass`** (360×250) — props `volts=1000`, focus `low | high | special | limit7 | old`
- 가로 로그축 100 V(x = 40) ~ 200 kV(x = 340). 아래에 눈금 "100 V", "1 kV", "10 kV", "100 kV"와 "한 칸에 10배".
- 두 줄(높이 34): "교류"(y ≈ 60), "직류"(y ≈ 134). 줄마다 저압·고압·특고압 세 칸을 옅게 채우고(저압 `--ok`, 고압 `--warn`, 특고압 `--bad`) 안에 이름. 칸 경계 위에 "1 kV"·"7 kV"(교류), "1.5 kV"·"7 kV"(직류).
- `old`: 교류 600 V, 직류 750 V 자리에 점선과 줄 아래 "구 기준 600 V"·"구 기준 750 V"(`--muted`, 강조하면 강조색). `limit7`: 두 줄의 7 kV 경계선과 글자. `low`·`high`·`special`: 두 줄의 그 칸(진하게 채우고 테두리).
- 지금 전압: 두 줄을 지나는 세로선과 맨 위 "1 kV".
- 조작: 슬라이더 `전압` — 목록 [220, 380, 600, 750, 1000, 1200, 1500, 3300, 6600, 7000, 22900, 154000]의 번호(0~11), 표시는 "380 V"·"1.2 kV"·"22.9 kV". props의 값이 목록에 없으면 가장 가까운 것. 캡션: `1.2 kV → 교류는 고압(1 kV 초과) · 직류는 저압(1.5 kV 이하)`

**`wireColors`** (360×240) — props 없음, focus `L1 | L2 | L3 | N | PE`
- 전선 다섯 가닥을 가로로 나란히. 왼쪽에 "L1", "L2", "L3", "N", "PE", 가운데에 피복(높이 14, 둥근 끝)과 오른쪽 끝에 드러난 구리(`--copper`, 높이 6), 오른쪽에 "갈색", "검은색", "회색", "파란색", "녹색-노란색". 색은 `--wire-*` 토큰, PE는 녹색 바탕에 노란 줄무늬. 피복마다 `--line` 테두리(어두운 화면에서 검은색이 보이게).
- 강조는 피복을 굵게(높이 20)하고 두 글자를 강조색·굵게. 전선 색 자체는 바꾸지 않는다.
- 조작 없음. 캡션: `L1 갈색 · L2 검은색(흑색) · L3 회색 · 중성선 N 파란색(청색) · 보호도체 PE 녹색-노란색`

**`conductorSize`** (360×230) — props `cond='low'`(`'low' | 'high' | 'lightning'`, 모르는 값이면 `low`), focus `cu6 | cu16 | fe50`
- 접지도체 단면 세 개를 실제 비율로: 구리 6, 구리 16, 철 50 mm²(반지름 = √(A/π) × 11px → 15.2, 24.8, 43.9). 바닥선을 맞춰 나란히 놓고 아래에 "구리 6 mm²", "구리 16 mm²", "철 50 mm²", 그 아래 조건 "저압", "고압 이상·피뢰 접속"(두 줄로 써도 된다), "모든 경우".
- 지금 조건에서 써야 하는 두 가지(저압이면 구리 6·철 50, 고압 이상이거나 피뢰 접속이면 구리 16·철 50)는 채우고, 나머지는 테두리만 점선으로 둔다. 구리 `--copper`, 철 `--muted`. 강조는 굵은 강조색 테두리와 글자.
- 조작: `<Seg>` 저압/고압 이상/피뢰시스템 접속. 캡션: `저압 접지도체: 구리 6 mm² · 철 50 mm² 이상` / `고압 이상 접지도체: 구리 16 mm² · 철 50 mm² 이상` / `피뢰시스템이 접속되는 접지도체: 저압이라도 구리 16 mm² · 철 50 mm² 이상`

**`peSize`** (360×260) — props `s=50`, focus `low | mid | high | point`
- box {x0: 48, x1: 336, y0: 30, y1: 196}, 가로 선도체 S 0~125 mm²(눈금 0, 16, 35, 50, 70, 95, 120), 세로 보호도체 0~70 mm²(눈금 0, 16, 35, 70). 세 구간을 따로 그린다: S ≤ 16 "S"(`low`), 16 < S ≤ 35 "16"(`mid`), S > 35 "S/2"(`high`). 35에서 16 → 17.5로 뛴다.
- 지금 S의 점과 두 축으로 내린 점선, "25 mm²"(`point`).
- 조작: 슬라이더 `선도체 S` — 목록 [6, 10, 16, 25, 35, 50, 70, 95, 120]의 번호, 표시는 "50 mm²". 캡션: `S = 50 > 35 → S/2 = 25 mm² 이상 (선도체와 같은 재질)`, `S = 95 > 35 → S/2 = 47.5 → 규격으로 50 mm²`, `S = 10 ≤ 16 → 같은 굵기 10 mm² 이상`, `16 < 25 ≤ 35 → 16 mm² 이상`

**`insulationTest`** (360×260) — props `cls='le500'`(`'selv' | 'le500' | 'gt500'`), focus `test | limit | row`
- 위(20~95): 절연저항계 상자("절연저항계", "DC 500 V")에서 나온 선이 전로(가로 도선, "전로")로 가고, 전로와 대지 사이에 절연저항 기호와 "R ≥ 1.0 MΩ", 절연저항계의 다른 단자는 대지로. 전로와 대지 사이에 직류를 걸어 잰다는 것이 보여야 한다.
- 아래: 표처럼 세 줄 "SELV·PELV", "FELV를 포함한 500 V 이하"(좁으면 두 줄로), "500 V 초과". 줄마다 시험전압 막대(DC 250·500·1,000 V, 1,000 V = 80px)와 절연저항 막대(0.5·1.0·1.0 MΩ, 1.0 = 44px), 막대 끝에 값. 열 제목 "시험전압", "절연저항(이상)".
- 지금 구분의 줄에 옅은 띠. `test`: 시험전압 막대들과 절연저항계의 전압 글자, `limit`: 절연저항 막대들과 R 글자, `row`: 지금 줄의 띠(진하게)와 이름.
- 조작: `<Seg>` SELV·PELV/500 V 이하/500 V 초과. 캡션: `FELV를 포함한 500 V 이하 → DC 500 V 로 재서 1.0 MΩ 이상`(구분마다 값이 바뀐다)

**`testVoltage`** (360×270) — props `kv=6.9, grounding='none'`, focus `bar | result | others`
- `WITHSTAND`의 일곱 줄을 위에서 아래로(줄 높이 24): 왼쪽 이름(글자 11), 막대(x = 170부터, 1.0 = 100px), 막대 끝에 "1.5" "1.25" … "0.64". 1.0 자리에 세로 점선과 맨 위 "× 1 (최대사용전압)".
- `withstandTest`가 고른 줄은 진하게(`bar`), 나머지는 옅게(`others` 강조면 나머지 줄의 막대·값에 강조색). 맨 아래 큰 글자 "6.9 × 1.5 = 10.35 kV"(`result`). 최저값이 걸리면 "최저 75 kV".
- 조작: `<Seg>` 여섯 보기: "6.9 kV"(none), "22.9 kV 다중접지"(multi), "22.9 kV 그 밖"(none), "66 kV 비접지"(none), "154 kV 직접접지"(direct), "345 kV 발·변전소"(directStation). props가 보기에 없으면 눌린 버튼이 없다. 캡션: `최대사용전압 6.9 kV(7 kV 이하) × 1.5 = 10.35 kV 를 10분간`

**`guyWire`** (360×290) — props 없음, focus `guy | strand | base | wire | road`
- 지표선 y = 230. 왼쪽 전주(x = 80, 꼭대기 y = 50, 땅속까지)와 기초 블록(`base`), 꼭대기에서 왼쪽 밖으로 나가는 고압 가공전선(`wire`). 꼭대기 조금 아래에서 오른쪽으로 수평 지지선이 도로(x 120~215)를 건너 받침 기둥(x = 250, 꼭대기 y = 74)으로 가고, 거기서 비스듬히 땅속 앵커(전주 버팀대, x ≈ 325)로 내려간다(`guy`, 두 구간 모두). 장력 방향이 맞아야 한다: 전선이 왼쪽으로 당기고 지지선이 오른쪽에서 버틴다.
- 도로 위 세로 치수 "5 m 이상", 아래 작은 글자 "교통에 지장이 없으면 4.5 m"(`road`). 지지선 옆 "지지선", "안전율 2.5 이상", "인장하중 4.31 kN 이상"(`guy`). 오른쪽에 지지선 단면 확대(원 안에 소선 세 가닥)와 "3가닥 이상", "지름 2.6 mm 이상"(`strand`). 기초 옆 "기초 안전율 2 이상"(`base`). 전선 위 "경동선 안전율 2.2 이상"(`wire`).
- 조작 없음. 캡션: `지지선(옛 용어 지선) 2.5 · 지지물 기초 2 · 고압 경동선 2.2 — 4.31 kN 이 따라붙는 쪽이 지지선`

**`poleDepth`** (360×290) — props `len=12, load='light'`, focus `len | depth`
- 왼쪽: 지표선 y = 205, 전주를 비율대로(1 m = 9px). 땅 위 L − d, 땅속 d. 왼쪽 치수선 "전장 12 m"(`len`), 오른쪽 아래 치수선 "매설 2.0 m"(`depth`). 땅속은 옅게 칠한다.
- 오른쪽: box {x0: 215, x1: 345, y0: 50, y1: 180}, 가로 전장 8~20 m(눈금 8, 12, 15, 20), 세로 깊이 0~3.5 m(눈금 0, 1, 2, 3). 지금 하중의 `poleDepth` 계단 그래프(15 m와 16 m에서 끊어 그린다)와 지금 전장의 점(`depth`).
- 조작: 슬라이더 `전장 L` 8~20 m (1), `<Seg>` 6.8 kN 이하/6.8 초과 9.8 kN 이하. 뒤의 것을 고르면 슬라이더 최소가 14로 바뀌고 지금 값도 14 이상으로 맞춘다. 캡션: `전장 12 m → 12/6 = 2.0 m 이상 (설계하중 6.8 kN 이하, 연약 지반 제외)`, 16: `15 m 초과 16 m 이하 → 2.5 m 이상`, 18: `16 m 초과 20 m 이하 철근콘크리트주 → 2.8 m 이상`, 하중이 크면 `14/6 + 0.3 = 2.63 m 이상`·`2.5 + 0.3 = 2.8 m 이상`

- [ ] **Step 4: 접지 도해의 매설 깊이**

`grounding`의 깊이 치수(`showDepth`)는 지금 TT·IT에서 설비측 접지극에 그려진다. 0.75 m 는 고압 이상 설비와 변압기 중성점 접지의 접지극에 걸린 값이므로(142.2), 다섯 계통 모두 전원측(변압기 중성점) 접지극에 그린다. 설비측에는 그리지 않는다.
- `Earth`에서 `side`를 없애고, 치수선은 x + 24, "지하 0.75 m 이상"은 치수선 오른쪽(+8, 왼쪽 맞춤), "지표"는 지표선 오른쪽 끝(x + 36, 왼쪽 맞춤)에 쓴다. 지금은 TN 계통에서 "지표"가 왼쪽 밖으로 나간다.
- `showDepth`이면 캡션 끝에 한 줄을 더한다: `접지극 깊이 0.75 m 이상: 고압 이상 설비, 변압기 중성점 접지`
- 고친 뒤 `CHECKED_TYPES`에 `grounding`을 넣어 다섯 계통이 모두 통과하는지 본다.

- [ ] **Step 5: 콘텐츠 연결**

`src/content/kec.ts`:

| 문항 | visual | 단계별 highlight (1 → 끝) |
|---|---|---|
| kec-q01 | `{ type: 'voltageClass', props: { volts: 1000 } }` | `{ focus: ['low'] }`, `{ focus: ['old', 'limit7'] }` |
| kec-q02 | `{ type: 'voltageClass', props: { volts: 7000 } }` | `{ focus: ['high', 'special'] }`, `{ volts: 22900, focus: ['special'] }` |
| kec-q03 | `{ type: 'wireColors' }` | `{ focus: ['L2'] }`, `{ focus: ['L1', 'L3', 'N'] }` |
| kec-q06 | `{ type: 'conductorSize', props: { cond: 'low' } }` | `{ focus: ['cu6'] }`, `{ cond: 'high', focus: ['cu16', 'fe50'] }` |
| kec-q07 | `{ type: 'conductorSize', props: { cond: 'lightning' } }` | `{ focus: ['cu16', 'fe50'] }`, `{ cond: 'low', focus: ['cu6'] }` |
| kec-q09 | `{ type: 'peSize', props: { s: 50 } }` | `{ focus: ['low', 'mid', 'high'] }`, `{ focus: ['high', 'point'] }`, `{ focus: ['mid'] }` |
| kec-q10 | `{ type: 'insulationTest', props: { cls: 'le500' } }` | `{ focus: ['test', 'limit'] }`, `{ focus: ['row'] }`, `{ cls: 'selv', focus: ['row', 'limit'] }` |
| kec-q11 | `{ type: 'testVoltage', props: { kv: 6.9, grounding: 'none' } }` | `{ focus: ['bar'] }`, `{ focus: ['result'] }`, `{ focus: ['others'] }` |
| kec-q12 | `{ type: 'testVoltage', props: { kv: 22.9, grounding: 'multi' } }` | `{ focus: ['bar'] }`, `{ focus: ['result'] }`, `{ grounding: 'none', focus: ['bar', 'result'] }` |
| kec-q16 | `{ type: 'guyWire' }` | `{ focus: ['guy', 'strand'] }`, `{ focus: ['base', 'wire'] }` |
| kec-q17 | `{ type: 'poleDepth', props: { len: 12 } }` | `{ focus: ['len'] }`, `{ focus: ['depth'] }`, `{ len: 16, focus: ['depth'] }` |

- 개념: `kec-voltage` → `{ type: 'voltageClass' }`, `kec-insulation` → `{ type: 'insulationTest' }`, `kec-support` → `{ type: 'guyWire' }` (셋 다 지금 그림이 없다).
- `verify-kec.test.ts`의 "도해: 문제가 정한 값은 visual.props 에 있다"에서 열한 문항이 `toBeNull()`인지 보던 반복문을 지우고, 대신 kec-q09(`s: 50`), kec-q11(`kv: 6.9`), kec-q12(`kv: 22.9, grounding: 'multi'`), kec-q17(`len: 12`)의 props를 `toEqual`로 확인한다.

`SMOKE_CASES`에 추가:
```ts
  ...[220, 1200, 154000].map((volts) => ({ type: 'voltageClass' as const, props: { volts } })),
  { type: 'wireColors' }, ...['low', 'high', 'lightning', 'unknown'].map((cond) => ({ type: 'conductorSize' as const, props: { cond } })),
  ...[10, 25, 95].map((s) => ({ type: 'peSize' as const, props: { s } })),
  ...['selv', 'le500', 'gt500', 'unknown'].map((cls) => ({ type: 'insulationTest' as const, props: { cls } })),
  { type: 'testVoltage' }, { type: 'testVoltage', props: { kv: 66, grounding: 'grounded' } }, { type: 'testVoltage', props: { kv: 345, grounding: 'directStation' } },
  { type: 'guyWire' }, { type: 'poleDepth' }, { type: 'poleDepth', props: { len: 18 } }, { type: 'poleDepth', props: { len: 12, load: 'heavy' } },
```
`CHECKED_TYPES`에 새 8종과 `grounding`을, `NEW_TYPES`에 새 8종을 더한다.

- [ ] **Step 6: 확인과 커밋**

Run: `npm test`, `npx tsc --noEmit` → 모두 통과, 출력에 경고 없음
새 도해와 접지 도해를 그림으로 뽑아 눈으로 본다(문항 11개의 기본·각 단계, kec-q08, 개념 카드 3개, 버튼별 모습과 슬라이더 양 끝, 다크 1장 — 전선 색은 다크에서도 구별되어야 한다).
```bash
git add src
git commit -m "feat: 전기설비기술기준 도해 8종"
```

---

### Task 24: 개념 카드의 그림 여러 장 + 모든 그림 검사

**Files:**
- Create: `src/features/concept/ConceptVisual.tsx`
- Create(Test): `src/features/concept/__tests__/ConceptVisual.test.tsx`, `src/visuals/__tests__/layout.tsx`, `layout.smoke.test.tsx`, `layout.em.test.tsx`, `layout.pw.test.tsx`, `layout.mc.test.tsx`, `layout.cc.test.tsx`, `layout.kec.test.tsx`, `textColors.test.tsx`
- Modify: `src/content/types.ts`, `src/content/index.ts`, `src/content/em.ts`, `pw.ts`, `mc.ts`, `cc.ts`, `kec.ts`, `src/features/concept/ConceptPage.tsx`, `src/features/quiz/SolutionPanel.tsx`, `src/theme.css`, `vite.config.ts`, 글자 자리를 고칠 그림(`src/visuals/ElectricField.tsx`, `MagneticField.tsx`, `Phasor.tsx`, `Bode.tsx`, `StepResponse.tsx`, `TransmissionLine.tsx`, `pw/PowerAngle.tsx`, `pw/LineDrop.tsx`, `pw/Arrester.tsx`, `common/spots.ts`)
- Modify(Test): `src/content/__tests__/figures.test.tsx`, `src/content/__tests__/integrity.test.ts`, `src/visuals/__tests__/cases.ts`, `sweep.tsx`, `textBoxes.ts`, `textBoxes.test.tsx`, `mcLines.test.tsx`, `smoke.test.tsx`, `phasor.test.tsx`
- Rename(Test): `src/features/__tests__/quiz.visualNull.test.tsx` → `quiz.visualFallback.test.tsx`

**Interfaces:**
- Consumes: Task 19~23의 모든 도해
- Produces: `Concept.visualLabel?: string`, `Concept.moreVisuals?: { label: string; spec: VisualSpec }[]`, `<ConceptVisual concept />`, `questionVisual(q: Question): VisualSpec | undefined`. `Question.visual`에서 `null`이 없어진다.

문항에서만 볼 수 있던 새 그림을 개념 카드에서도 버튼으로 바꿔 볼 수 있게 한다. "모든 개념과 문항에 맞는 그림이 있다", "그림 글자가 걸리지 않고 잘 보인다"를 테스트로 굳힌다.

이 Task의 코드는 복사본에서 모두 돌려 보았다(전체 시험, 타입 검사, 두 가지 빌드 통과). 같은 코드가 작업 폴더의 `task-24.patch`에 있다. 저장소 루트에서 시험 파일만 먼저 적용해 실패를 보고, 나머지를 적용해 통과를 본다.
```bash
PATCH=.superpowers/sdd/00-overview/task-24.patch
git apply --check $PATCH                              # 걸리면 여기서 멈추고 보고한다
git apply --include='*__tests__*' $PATCH && npx vitest run src/visuals src/content src/features/concept   # 실패를 확인
git apply --exclude='*__tests__*' $PATCH
```
적용한 뒤 `git diff`를 처음부터 끝까지 읽으며 아래 Step과 견준다. 아래와 다른 곳이 있으면 보고한다.

- [ ] **Step 1: 타입과 고르기 함수**

`src/content/types.ts`: `Concept`의 `visual`을 아래로, `Question`의 `visual`을 `visual?: VisualSpec;`(주석: `/** 없으면 개념의 첫 그림을 쓴다 */`)로 바꾼다.
```ts
  /** 개념 카드의 첫 그림. 그림이 따로 없는 문항의 해설에도 쓴다 */
  visual?: VisualSpec;
  /** 그림이 여러 장일 때 첫 그림의 버튼 이름과 나머지 그림 */
  visualLabel?: string;
  moreVisuals?: { label: string; spec: VisualSpec }[];
```
`src/content/index.ts`에 추가하고 `SolutionPanel`이 쓰게 한다(지금 그 안에 있는 `spec` 계산을 바꾼다):
```ts
/** 해설에 보일 그림: 문항의 그림, 없으면 첫 관련 개념의 그림 */
export const questionVisual = (q: Question): VisualSpec | undefined => q.visual ?? getConcept(q.conceptIds[0])?.visual;
```
`visual: null`인 문항이 없어지므로 `quiz.visualNull.test.tsx`는 이름을 바꾸고, 남는 규칙을 확인하게 고친다. `src/features/__tests__/quiz.visualFallback.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { allQuestions, getConcept } from '../../content';
import { Visual } from '../../visuals/Visual';

describe('그림이 따로 없는 문항', () => {
  it('첫 관련 개념의 그림으로 해설한다', async () => {
    const q = allQuestions.find((x) => !x.visual)!;
    const own = render(<Visual spec={getConcept(q.conceptIds[0])!.visual!} />);
    const picture = own.container.querySelector('svg')!.getAttribute('aria-label');
    own.unmount();

    renderApp(`/quiz/run?src=question&id=${q.id}`);
    await userEvent.click(within(screen.getByRole('group', { name: '보기' })).getAllByRole('button')[q.answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(document.querySelector('.solution svg')).toHaveAttribute('aria-label', picture);
  });
});
```

- [ ] **Step 2: 개념 카드 그림**

`src/features/concept/__tests__/ConceptVisual.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { getConcept } from '../../../content';
import type { Concept } from '../../../content/types';
import ConceptVisual from '../ConceptVisual';

const one: Concept = { ...getConcept('em-gauss')!, visual: { type: 'torqueSlip' }, visualLabel: undefined, moreVisuals: undefined };
const two: Concept = { ...one, visualLabel: '토크', moreVisuals: [{ label: '전계', spec: { type: 'electricField', props: { mode: 'parallelPlate' } } }] };
const picture = () => screen.getByRole('img').getAttribute('aria-label');

describe('개념 카드의 그림', () => {
  it('한 장이면 고르는 버튼이 없다', () => {
    render(<ConceptVisual concept={one} />);
    expect(screen.queryByRole('group', { name: '그림 고르기' })).toBeNull();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('버튼을 누르면 그림이 바뀌고 다시 돌아온다', () => {
    render(<ConceptVisual concept={two} />);
    const first = picture();
    expect(screen.getByRole('button', { name: '토크' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '전계' }));
    expect(picture()).not.toBe(first);
    expect(screen.getByRole('button', { name: '전계' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '토크' }));
    expect(picture()).toBe(first);
  });

  it('그림이 없는 개념이면 아무것도 그리지 않는다', () => {
    const { container } = render(<ConceptVisual concept={{ ...one, visual: undefined }} />);
    expect(container).toBeEmptyDOMElement();
  });
});
```
`src/features/concept/ConceptVisual.tsx`
```tsx
import { useState } from 'react';
import type { Concept } from '../../content/types';
import { Seg } from '../../visuals/common/Seg';
import { Visual } from '../../visuals/Visual';

/** 개념 카드의 그림. 여러 장이면 위의 버튼으로 바꿔 본다. 다른 개념으로 넘어갈 때는 key 로 다시 마운트한다. */
export default function ConceptVisual({ concept }: { concept: Concept }) {
  const [index, setIndex] = useState(0);
  if (!concept.visual) return null;
  const items = [{ label: concept.visualLabel ?? concept.title, spec: concept.visual }, ...(concept.moreVisuals ?? [])];
  return (
    <div className="concept-visual">
      {items.length > 1 && (
        <Seg label="그림 고르기" options={items.map(({ label }, i) => ({ value: i, label }))} value={index} onChange={setIndex} />
      )}
      <Visual spec={items[index].spec} />
    </div>
  );
}
```
`ConceptPage`의 `{concept.visual && <Visual spec={concept.visual} />}`를 `<ConceptVisual key={concept.id} concept={concept} />`로 바꾼다. 그림을 고르는 버튼은 도해 안의 조작 버튼(칠한 버튼)과 바로 위아래로 놓이므로 밑줄 탭으로 그린다. `src/theme.css` 끝에:
```css
/* 개념 카드의 그림 고르기: 도해 안의 조작 버튼과 헷갈리지 않게 밑줄 탭으로 */
.concept-visual { margin: 16px 0 12px; }
.concept-visual > .seg { display: flex; gap: 0 4px; border-bottom: 1px solid var(--line); }
.concept-visual > .seg button { margin-bottom: -1px; border: 0; border-bottom: 3px solid transparent; border-radius: 0; background: none; color: var(--muted); }
.concept-visual > .seg button[aria-pressed='true'] { background: none; border-bottom-color: var(--accent); color: var(--accent); font-weight: 700; }
```

- [ ] **Step 3: 개념마다 그림 연결**

첫 그림(`visual`)은 그대로 두고 `visualLabel`과 `moreVisuals`를 더한다. 문항에 쓴 것과 같은 props를 쓴다. 표에 없는 개념은 그림이 한 장이다.

| 개념 | visualLabel | moreVisuals (버튼 이름: 그림) |
|---|---|---|
| em-image | 영상법 | 전계의 굴절: `refraction` θ₁ 30, ε 2 → 6 |
| em-biot | 직선 도선 | 원형 코일: `currentLoop` |
| em-inductance | 도선 사이의 힘 | 코일의 결합: `coupledCoils` L₁ 4, L₂ 9, k 0.5 |
| em-induction | 움직이는 도체 | 표피효과: `skinDepth` |
| em-wave | 평면파 | 매질 속 속도: `waveMedium` ε 4, μ 1 / 변위전류: `displacementCurrent` |
| pw-line | π형 회로 | 등가선간거리: `conductorSpacing` |
| pw-transmission | 페란티 현상 | 전압강하: `lineDrop` / 송전전력: `powerAngle` |
| pw-protection | 뇌 방호 설비 | 피뢰기: `arrester` / 비율차동 계전기: `differentialRelay` |
| pw-distribution | 역률 개선 | 부등률: `demandCurve` / 승압과 손실: `lossBars` |
| pw-generation | 화력(랭킨) | 수력: `hydro` |
| mc-dc | 분권 회로 | 중권·파권: `windingPaths` / 토크: `torqueSpeed` / 속도 특성: `speedLoad` |
| mc-sync | 벡터도 | 극수와 속도: `syncPoles` / 단락비: `shortCircuitRatio` |
| mc-connection | Y-Δ 결선 | V결선: `openDelta` |
| mc-induction | 토크 곡선 | 2차 입력의 분배: `inductionPower` |
| mc-rectifier | 정류 파형 | 변환장치: `converterMap` (props 없음) |
| cc-phasor | 위상차 | 최대전력: `maxPower` |
| cc-threephase | 3상 벡터 | 2전력계법: `twoWattmeter` |
| cc-symmetric | 벡터 연산자 | 1선 지락: `sequenceNetwork` |
| cc-transfer | 피드백 접속 | 최종값: `stepResponse` order 1, tau 0.5, gain 2.5 |
| cc-stability | 보드선도 | 적분요소: `bode` integrator, K 10 / 극의 위치: `polePlane` |
| kec-voltage | 전압의 구분 | 전선의 색: `wireColors` |
| kec-earthing-conductor | 접지극 깊이 | 접지도체: `conductorSize` / 보호도체: `peSize` |
| kec-insulation | 절연저항 | 절연내력: `testVoltage` |
| kec-support | 지지선 | 전주 매설 깊이: `poleDepth` |

버튼 이름이 실제 그림과 다르면 고치지 말고 보고한다.

- [ ] **Step 4: 모든 그림 검사**

지금은 글자끼리의 겹침과 화면 밖만 여러 그림에서 보고, 선과 점이 글자를 지나는지는 일부 그림에서만 본다. 모든 그림을 세 가지로 본다. 한 파일에서 돌리면 30초쯤 걸리므로 과목별 파일로 나눠 동시에 돌린다. 새로 걸리는 그림이 있으면 그림을 고친다(검사를 느슨하게 하지 않는다).

`src/visuals/__tests__/cases.ts`에서 `CHECKED_TYPES`를 지운다. `sweep.tsx`에 추가하고, `mcLines.test.tsx`도 이것을 쓴다(지금은 눈금을 모두 돌아 한 파일에 25초가 걸린다):
```ts
/** 슬라이더가 설 수 있는 값. 13개보다 많으면 처음부터 끝까지 고르게 13개만 */
export function stops({ min, max, step }: HTMLInputElement): number[] {
  const all = steps(Number(min), Number(max), Number(step));
  return all.length <= 13 ? all : Array.from({ length: 13 }, (_, k) => all[Math.round((k * (all.length - 1)) / 12)]);
}
```

`src/visuals/__tests__/textBoxes.ts`: 꺾은선을 읽고, clipPath로 잘려 보이지 않는 선은 빼고, 점을 찍어 어림하던 교차 계산을 `common/spots.ts`의 `crosses`로 바꾼다(더 빠르고 정확하다). `crosses`를 내보낸다. `textBoxes`가 돌려주는 상자에는 `onFill: t.classList.contains('on-fill')`(칠한 도형 위에 일부러 쓴 글자)를 더하고, `dotProblems`는 글자 내용 대신 이 값으로 그런 글자를 뺀다(`!b.onFill && dots.some(…)`). 지금은 같은 글자가 두 개면 가려진 쪽도 넘어간다. `textProblems`는 그대로 둔다.
```ts
import { crosses, type Segment } from '../common/spots';

/** clipPath 로 잘려 보이지 않는 점인가 */
function hidden(svg: Element, el: Element): (x: number, y: number) => boolean {
  const id = /#([^)]+)/.exec(el.getAttribute('clip-path') ?? '')?.[1];
  const rect = id && svg.querySelector(`[id="${id}"] rect`);
  if (!rect) return () => false;
  const [x0, y0, w, h] = ['x', 'y', 'width', 'height'].map((a) => Number(rect.getAttribute(a)));
  return (x, y) => x < x0 || x > x0 + w || y < y0 || y > y0 + h;
}

/** <line>, <polyline>, 그리고 직선 명령(M·L·H·V)만 쓴 <path> 의 보이는 선분. 호가 섞인 path 와 눈금 격자(--line)는 뺀다 */
function segments(svg: Element): Segment[] {
  const out: Segment[] = [];
  for (const el of svg.querySelectorAll('line, path, polyline')) {
    if (el.getAttribute('stroke') === 'var(--line)') continue;
    if (el.tagName === 'line') {
      out.push(['x1', 'y1', 'x2', 'y2'].map((a) => Number(el.getAttribute(a))) as Segment);
      continue;
    }
    const d = el.tagName === 'polyline' ? `M${el.getAttribute('points')!.trim().split(/\s+/).join('L')}` : el.getAttribute('d') ?? '';
    if (/[^MLHV\d\s.,-]/.test(d)) continue;
    const off = hidden(svg, el);
    let [x, y] = [0, 0];
    for (const [, cmd, args] of d.matchAll(/([MLHV])([^MLHV]*)/g)) {
      const n = args.trim().split(/[\s,]+/).map(Number);
      const [nx, ny] = cmd === 'H' ? [n[0], y] : cmd === 'V' ? [x, n[0]] : [n[0], n[1]];
      if (cmd !== 'M' && !(off(x, y) && off(nx, ny))) out.push([x, y, nx, ny]);
      [x, y] = [nx, ny];
    }
  }
  return out;
}

/** 선이 지나가는 글자. tol: 글자 상자를 안쪽으로 줄이는 폭(px) */
export function lineProblems(svg: Element, tol = 1): string[] {
  const segs = segments(svg);
  return textBoxes(svg)
    .filter((b) => segs.some((s) => crosses([b.x0 + tol, b.y0 + tol, b.x1 - tol, b.y1 - tol], s)))
    .map((b) => `선이 지나감: ${b.text}`);
}
```
글자 폭은 브라우저에서 잰 값으로 바꾼다. 지금 어림값(한글 0.92em)은 PC의 맑은 고딕(1em)보다 좁아서, PC에서 실제로 겹치는 글자를 놓친다. `charWidth`를 지우고 아래로 바꾼다.
```ts
/** 글자 폭[em]. 앱이 쓰는 글꼴 가운데 가장 넓은 맑은 고딕(Windows)을 브라우저에서 쟀다. 휴대폰 글꼴은 이보다 좁다 */
const WIDTHS: [number, string][] = [
  [0.25, ".,·:;'′|ijl"], [0.31, 'I()[]'], [0.36, ' frtJ⌈⌉'], [0.41, '°/-⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉'], [0.5, 'cksvxyzFLετ'],
  [0.57, '0123456789aeEPSTY∂'], [0.64, 'bdghnopquBCKRVXZαδηθμπσ'], [0.72, 'AGU−=+×÷~≤≥√∠Δφ'], [0.78, 'DHNOQwΦΩ'], [0.88, 'm%ω'], [0.95, 'MW→←↔'],
];
const EM = new Map(WIDTHS.flatMap(([em, chars]) => [...chars].map((ch): [string, number] => [ch, em])));

/** 표에 없는 글자(한글)는 1em */
export const textWidth = (s: string, fontSize: number): number => [...s].reduce((w, ch) => w + (EM.get(ch) ?? 1), 0) * fontSize;
```

`src/visuals/__tests__/layout.tsx`
```tsx
import { expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { conceptsBySubject, questionsBySubject, questionVisual } from '../../content';
import type { SubjectId, VisualSpec } from '../../content/types';
import { Visual } from '../Visual';
import { stops } from './sweep';
import { dotProblems, lineProblems, RAW_SUB, textProblems } from './textBoxes';

export interface Case { name: string; spec: VisualSpec; override?: Record<string, unknown> }

/** 한 과목의 개념 그림과, 문항의 그림을 처음 모습과 강조가 있는 해설 단계마다 */
export const subjectCases = (subject: SubjectId): Case[] => [
  ...conceptsBySubject(subject).flatMap(({ id, visual, moreVisuals = [] }) => [
    ...(visual ? [{ name: id, spec: visual }] : []),
    ...moreVisuals.map(({ label, spec }) => ({ name: `${id} ${label}`, spec })),
  ]),
  ...questionsBySubject(subject).flatMap((q) => {
    const spec = questionVisual(q);
    if (!spec) return [];
    return [{ name: q.id, spec }, ...q.steps.flatMap(({ highlight }, i) => (highlight ? [{ name: `${q.id} 단계 ${i + 1}`, spec, override: highlight }] : []))];
  }),
];

/** 버튼을 누르지 않은 상태와 하나씩 누른 상태마다, 슬라이더를 하나씩 처음부터 끝까지 옮기며 글자 자리를 본다 */
export function checkLayout({ spec, override }: Case) {
  const show = () => render(<Visual spec={spec} override={override} />);
  const problems = new Set<string>();
  const look = (c: HTMLElement, where: string) => {
    const svg = c.querySelector('svg')!;
    for (const p of [...textProblems(svg), ...lineProblems(svg), ...dotProblems(svg)]) problems.add(`[${where}] ${p}`);
    for (const el of c.querySelectorAll('figcaption, .viz-slider > span, button')) {
      if (RAW_SUB.test(el.textContent ?? '')) problems.add(`[${where}] 아래첨자를 바꾸지 않은 글자: ${el.textContent}`);
    }
  };
  const first = show();
  look(first.container, '처음');
  const buttons = first.container.querySelectorAll('button').length;
  first.unmount();
  for (let b = 0; b <= buttons; b++) {
    const { container, unmount } = show();
    if (b > 0) { fireEvent.click(container.querySelectorAll('button')[b - 1]); look(container, `버튼 ${b}`); }
    container.querySelectorAll<HTMLInputElement>('input[type=range]').forEach((input, s) => {
      const start = input.value;
      for (const value of stops(input)) {
        fireEvent.change(input, { target: { value: String(value) } });
        look(container, `버튼 ${b || '없음'}, 슬라이더 ${s + 1} = ${input.value}`);
      }
      fireEvent.change(input, { target: { value: start } });
    });
    unmount();
  }
  expect([...problems]).toEqual([]);
}
```
`layout.em.test.tsx`(다른 네 과목도 `em`만 바꿔 같은 모양):
```tsx
import { describe, it } from 'vitest';
import { checkLayout, subjectCases } from './layout';

describe('em 그림의 글자가 다른 글자, 선, 점에 걸리지 않는다', () => {
  it.each(subjectCases('em'))('$name', checkLayout);
});
```
`layout.smoke.test.tsx`
```tsx
import { describe, it } from 'vitest';
import { SMOKE_CASES } from './cases';
import { checkLayout } from './layout';

describe('여러 props 로 그린 그림의 글자가 다른 글자, 선, 점에 걸리지 않는다', () => {
  it.each(SMOKE_CASES.map((spec) => ({ name: JSON.stringify(spec), spec })))('$name', checkLayout);
});
```
`textBoxes.test.tsx`는 검사 함수가 제대로 잡는지만 보게 다시 쓴다(`mcLines.test.tsx`에 있는 "점선이 글자를 지나면 …", "점이 글자를 덮으면 …"은 여기로 옮긴 셈이니 거기서 지운다. Task 23에서 KEC 그림에만 걸던 선·점 검사도 `layout.*`가 모든 그림에 대신한다).
```tsx
import type { ReactNode } from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { dotProblems, lineProblems, textProblems, textWidth } from './textBoxes';

/** "전압" 글자가 하나 있는 그림에 body 를 더한 것 */
const draw = (body: ReactNode) => render(<svg viewBox="0 0 100 50"><text x={10} y={20}>전압</text>{body}</svg>).container.querySelector('svg')!;
/** 왼쪽 절반만 보이는(또는 오른쪽 절반만) 가로선 */
const clipped = (x: number) => <><clipPath id="half"><rect x={x} y={0} width={50} height={50} /></clipPath><path clipPath="url(#half)" d="M10 16 H40" /></>;

describe('글자 자리 검사가 잡는 것', () => {
  it('겹친 글자와 화면 밖 글자', () => {
    expect(textProblems(draw(<><text x={14} y={22}>전류</text><text x={95} y={40}>화면 밖 글자</text></>)))
      .toEqual(['겹침: 전압 ↔ 전류', '화면 밖: 화면 밖 글자']);
  });

  it.each<[string, ReactNode, ReactNode]>([
    ['선', <line x1={0} y1={16} x2={90} y2={16} />, <line x1={0} y1={30} x2={90} y2={30} />],
    ['path', <path d="M0 30 H20 V0" />, <path d="M0 30 H60 V0" />],
    ['꺾은선', <polyline points="0,0 20,16 40,50" />, <polyline points="0,40 20,30 60,30" />],
    ['잘린 path', clipped(0), clipped(50)],
  ])('%s: 글자를 지나면 잡고, 비켜 있거나 보이지 않으면 넘어간다', (_, hit, clear) => {
    expect(lineProblems(draw(hit))).toEqual(['선이 지나감: 전압']);
    expect(lineProblems(draw(clear))).toEqual([]);
  });

  it('글자를 덮은 점은 잡고, 비켜 있거나 속이 빈 원은 넘어간다', () => {
    // 칠한 도형 위에 일부러 쓴 같은 글자가 있어도, 가려진 쪽은 잡는다
    expect(dotProblems(draw(<><circle cx={20} cy={16} r={5} fill="red" /><text className="on-fill" x={60} y={40}>전압</text></>))).toEqual(['점이 가림: 전압']);
    expect(dotProblems(draw(<><circle cx={60} cy={16} r={5} fill="red" /><circle cx={20} cy={16} r={5} fill="none" /></>))).toEqual([]);
  });

  it.each([
    ['지름 2.6 mm 이상', 8.13], ['60 kV 초과 접지식', 8.3], ['한 상 2,000 V → 선간 √3 × 2,000 = 3,464 V', 19.97], ['GM = 20 dB', 5.66],
  ])('"%s" 의 폭은 브라우저에서 잰 %sem 보다 조금 넓게 잡는다', (text, em) => {
    expect(textWidth(text, 1)).toBeGreaterThanOrEqual(em);
    expect(textWidth(text, 1)).toBeLessThan(em * 1.06);
  });
});
```
`src/visuals/__tests__/smoke.test.tsx`에 추가:
```tsx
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
    while (walker.nextNode()) if (FLAT.test(walker.currentNode.textContent ?? '')) flat.add(`${spec.type}: ${walker.currentNode.textContent}`);
    unmount();
  }
  expect([...flat]).toEqual([]);
});
```
`src/content/__tests__/figures.test.tsx`: 첫 테스트의 `q.visual`을 `questionVisual(q)`로 바꾸고 아래를 추가한다. `integrity.test.ts`의 "도해 타입이 등록되어 있다"는 `moreVisuals`도 보게 한다.
```tsx
describe('모든 개념과 문항에 그림이 있다', () => {
  it('개념마다 그림이 있고, 여러 장이면 버튼 이름이 모두 있고 서로 다르다', () => {
    for (const c of allConcepts) {
      expect(c.visual, c.id).toBeDefined();
      if (!c.moreVisuals) continue;
      const labels = [c.visualLabel, ...c.moreVisuals.map((v) => v.label)];
      expect(labels.every(Boolean), c.id).toBe(true);
      expect(new Set(labels).size, c.id).toBe(labels.length);
    }
  });

  it('문항마다 그림이 있고, 적어도 한 단계에서 그림이 바뀐다', () => {
    const still = allQuestions.filter((q) => {
      const spec = questionVisual(q);
      if (!spec) return true;
      const base = html({ spec });
      return !q.steps.some((s) => s.highlight && html({ spec, override: s.highlight }) !== base);
    });
    expect(still.map((q) => q.id)).toEqual([]);
  });

  it('도해는 모두 어딘가에서 쓰인다', () => {
    const used = new Set([...allConcepts.flatMap((c) => [c.visual, ...(c.moreVisuals ?? []).map((v) => v.spec)]), ...allQuestions.map(questionVisual)].map((v) => v?.type));
    expect(Object.keys(visualRegistry).filter((t) => !used.has(t as VisualType))).toEqual([]);
  });
});
```

- [ ] **Step 5: 이전 그림에 남은 글자 자리**

Task 19~21에서 만든 그림과 처음 그림에, 슬라이더를 옮기거나 강조하면 선·점이 글자를 지나는 곳이 남아 있다. 아래처럼 고친다(코드는 `task-24.patch`). 표의 그림을 모두 그려 본다.

| 그림 | 걸리던 곳 | 고친 모습 |
|---|---|---|
| `electricField` 점전하·영상법 | "+Q", "영상전하 −Q", "F"를 전기력선이 지나간다 | 전하 이름은 원(반지름 12) 안에 쓰고, 전기력선은 원 둘레에서 시작하고 끝난다. 영상전하는 점선 원 안에 "−Q", 아래에 "영상전하". "F"는 전기력선 사이의 가장 가까운 빈 곳 |
| `magneticField` 직선 도선 | "I"가 첫 원의 화살촉에, "r"이 원에 걸린다 | 원을 r = 1, 2, 3에 맞춰(r = 1이 36px) 그린다. "I"는 도선 바로 위, "r"은 원과 원 사이 가운데 |
| `magneticField` 움직이는 도체 | 전류 화살촉이 "×"에 닿는다 | 화살표를 도선 쪽으로 3px |
| `phasor` vi, power | θ, θ₁, Q 등이 호, Q 점선, P 막대, 화살표에 걸린다 | 글자를 모두 `spotPicker`로 놓는다. θ는 이등분선 위 → Q선 오른쪽 → V축 건너편 → 원점 왼쪽 순서 |
| `phasor` rlc | "I →"를 V 점선이, V_L·V_C 글자를 옆 화살표가 지나간다 | "I →"는 가로축 오른쪽 끝 아래. V가 아래로 기울면 V_R 글자는 축 위. 크기가 0인 전압은 이름을 쓰지 않는다 |
| `phasor` groundFault | "N"이 b상 화살표에 닿는다 | 원점 왼쪽 |
| `bode` | 제목, "GM", "PM", "−3 dB"를 곡선과 점선이 지나간다 | 제목은 두 그래프 모두 오른쪽 위, GM은 뒤쪽 교차점 오른쪽 0 dB 위, PM은 앞쪽 교차점 왼쪽 −180° 아래, "−3 dB"는 평평한 이득선 위 |
| `stepResponse` 1차계 | "τ"가 자기 점선 위. cc-q14에서 τ를 2.4 이상으로 옮기면 "63.2%"가 화면 밖 | τ는 점선 오른쪽, 63.2%는 오른쪽 끝에 가까우면 점의 왼쪽 아래 |
| `stepResponse` 2차계 | "최종값 1"을 응답 곡선이, "M_p"를 점이 가린다 | 최종값은 `spotPicker`, M_p는 3px 위 |
| `transmissionLine` 페란티 | "I_c (+90°)"가 V_r 점에 닿는다 | 화살표 끝의 오른쪽 |
| `powerAngle` | 강조한 점이 "최대 … MW"와 눈금 0을 덮고, 90°에서 같은 값이 두 번 나온다 | 점을 조금 작게, "최대"를 4px 위로, 90°에서는 점의 값을 쓰지 않는다 |
| `lineDrop` | 역률 0.95에서 "θ"가 V_r의 생략 표시(//)에 닿는다 | 생략 표시를 오른쪽으로 6px |
| `arrester` | 제한전압 1.2에서 강조한 "방전개시"의 끝이 서지 꼬리에 닿는다 | BIL을 넘을 때만 4px 아래로 |

`phasor.test.tsx`: 파일 안의 `crosses`를 지우고 `common/spots.ts`의 것을 쓴다(글자 상자는 `[x0, y0, x1, y1]`로 넘긴다). 그리고 아래를 추가한다.
```tsx
/** props 로 그린 페이저의 글자 문제와 글자 이름 */
const look = (props: Record<string, unknown>) => {
  const { container, unmount } = render(<Visual spec={{ type: 'phasor', props }} />);
  const svg = container.querySelector('svg')!;
  const out = { problems: [...textProblems(svg), ...lineProblems(svg)], names: textBoxes(svg).map((b) => b.text) };
  unmount();
  return out;
};

describe('페이저 글자는 어떤 값에서도 다른 글자와 선에 걸리지 않는다', () => {
  it('전압·전류: 위상차 1° 간격, θ 는 늘 보인다', () => {
    const bad: string[] = [];
    for (let deg = -90; deg <= 90; deg++) {
      const { problems, names } = look({ mode: 'vi', angleDeg: deg });
      bad.push(...problems.map((p) => `${deg}° ${p}`));
      if (deg !== 0 && !names.includes('θ')) bad.push(`${deg}° θ 없음`);
    }
    expect(bad).toEqual([]);
  });
  it('전력 삼각형: 개선 전후의 각', () => {
    const bad: string[] = [];
    for (let a = 5; a <= 80; a += 5) for (let b = 0; b <= a; b += 5) bad.push(...look({ mode: 'power', angleDeg: a, improveDeg: b }).problems.map((p) => `${a}°/${b}° ${p}`));
    expect(bad).toEqual([]);
  });
  it('RLC 직렬: X_L, X_C', () => {
    const bad: string[] = [];
    for (let l = 0; l <= 10; l++) for (let c = 0; c <= 10; c++) bad.push(...look({ mode: 'rlc', xl: l / 5, xc: c / 5 }).problems.map((p) => `${l / 5}/${c / 5} ${p}`));
    expect(bad).toEqual([]);
  });
});
```

- [ ] **Step 6: 글자 전용 색**

주황·초록·빨강 글자는 밝은 화면에서 바탕과의 대비가 2.3~4.2:1이라 작은 글자가 흐리다. 선·면의 색은 그대로 두고 글자만 같은 계열의 진한 색(어두운 테마에서는 밝은 색)으로 바꿔 4.5:1을 넘긴다. 도해 코드는 고치지 않는다. `.viz-svg text` 안에서 색 토큰을 다시 정의하면 글자의 `fill="var(--ok)"`가 그 값을 쓴다. `<g fill>`에서 물려받은 색에는 듣지 않으므로 글자에는 `fill`을 직접 쓴다.

`src/visuals/__tests__/textColors.test.tsx`
```tsx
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
```
`src/theme.css`: `:root`와 어두운 테마 두 곳(`data-theme=dark`, `prefers-color-scheme`)에 `--ok-ink`, `--bad-ink`, `--warn-ink`, `--pw-ink`, `--wire-brown-ink`, `--wire-gray-ink`를 더하고, "도해 글자" 규칙 앞에 아래를 넣는다. 상태 글자(`.sync-synced`, `.sync-unsaved`, `.acc-val.*`)도 `-ink`를 쓴다.
```css
/* 도해 글자는 같은 계열의 진한 색으로. 도해 코드는 선·면과 똑같이 var(--ok) 등을 쓴다 */
.viz-svg text { --ok: var(--ok-ink); --bad: var(--bad-ink); --warn: var(--warn-ink); --pw: var(--pw-ink); --wire-brown: var(--wire-brown-ink); --wire-gray: var(--wire-gray-ink); }
```
| 토큰 | 밝은 테마 | 어두운 테마 |
|---|---|---|
| `--ok-ink` | `#257c35` | `#32a949` |
| `--bad-ink` | `#d42020` | `#e96c6c` |
| `--warn-ink` | `#9e5c00` | `#f08c00` |
| `--pw-ink` | `#ba470a` | `#f3691e` |
| `--wire-brown-ink` | `#8f6243` | `#c8956d` |
| `--wire-gray-ink` | `#666d75` | `#adb5bd` |

`vite.config.ts`: 스타일시트를 글자로 읽는 시험에 내용을 주고(`css`), 시험을 빠르게 하고(`pool`), 묶음 크기 알림을 끈다.
```ts
  // 오프라인에서 쓰도록 처음에 통째로 받는 앱이라 묶음을 나누지 않는다
  build: { outDir: mode === 'embed' ? 'dist-embed' : 'dist', chunkSizeWarningLimit: 1200 },
…
  test: {
    environment: 'jsdom',
    pool: 'vmThreads', // jsdom 을 파일마다가 아니라 일꾼마다 한 번 만든다(전체 시험이 두 배쯤 빨라진다)
    setupFiles: ['./src/test/setup.ts'],
    css: { include: /\?raw$/ }, // 스타일시트는 글자로 읽는 시험(?raw)에만 내용을 준다
  },
```

- [ ] **Step 7: 폭 360px 휴대폰**

갤럭시 대부분은 화면 폭이 360px이다. 이 폭에서 개념 카드의 네 칸 표 두 개(`pw-neutral`, `kec-earthing-system`)가 4~5px 넘치고, 식 세 개가 옆으로 잘린다.
- `src/theme.css`의 `.table-wrap .nowrap` 규칙 뒤에:
```css
/* 폭 360px 휴대폰에서 네 칸 표가 옆으로 넘치지 않게 */
@media (max-width: 374px) { .table-wrap th, .table-wrap td { padding-inline: 5px; } }
```
- 식 세 개를 `\\begin{gathered} … \\\\[6pt] … \\end{gathered}`로 두 줄에 쓴다: `pw-fault`의 "%임피던스", `mc-dc`의 "유기기전력", `cc-symmetric`의 "연산자"($a^2=1\angle240^\circ=…$).
- `cc.ts`의 `\\angle-120`, `\\angle-60`은 빼기 부호 양옆이 벌어진다(“1∠ − 120°”). `\\angle{-}120`처럼 쓴다.

- [ ] **Step 8: 확인과 커밋**

Run: `npm test`, `npx tsc --noEmit`, `npm run build` → 모두 통과, 출력에 경고 없음
Step 5의 그림과, 개념 카드에 새로 붙은 그림을 그려 본다. 어두운 화면도 한 장 본다.
```bash
git add src vite.config.ts
git commit -m "feat: 개념 카드에서 그림 여러 장 보기, 모든 그림의 글자 자리와 색 검사"
```

### Task 25: 풀이와 맞지 않는 그림이 나오던 9문항의 새 도해

**Files:**
- Create: `src/visuals/em/LineCharge.tsx`, `ChargedSphere.tsx`, `CapacitorEnergy.tsx`, `src/visuals/pw/BundledConductor.tsx`, `PetersenCoil.tsx`, `src/visuals/mc/SaturationCurve.tsx`, `VoltageRegulation.tsx`, `MaxEfficiency.tsx`, `ParallelBank.tsx`
- Create(Test): `src/visuals/__tests__/answers.test.tsx`
- Modify: `src/visuals/math/em.ts`, `math/pw.ts`, `math/machine.ts`, `src/visuals/registry.ts`, `src/content/types.ts`(`VisualType`), `src/content/em.ts`, `pw.ts`, `mc.ts`
- Modify(Test): `src/visuals/__tests__/em.test.ts`, `pw.test.ts`, `machine.test.ts`, `cases.ts`, `smoke.test.tsx`, `src/content/__tests__/figures.test.tsx`, `verify-mc.test.ts`

**Interfaces:**
- Consumes: Task 19의 공통 부품과 그림 규칙, Task 24의 `visualLabel`·`moreVisuals`와 모든 그림 검사
- Produces: `VisualType` 9개(아래 표). 뒤에 오는 Task는 없다.

84문항의 해설 단계를 그림과 하나씩 견주어 보니, 9문항은 가까운 다른 그림을 빌려 써서 풀이의 식과 답이 그림에 나오지 않는다(선전하 문제에 점전하, 도체구 문제에 점전하, 정전에너지 문제에 평행판 전기력선, 복도체·소호리액터 문제에 π형 회로와 지락 벡터도, 단락비·전압변동률·최대효율·병렬운전 문제에 벡터도와 등가회로). 풀이의 숫자가 그대로 보이는 그림으로 바꾸고, 관련 개념 카드에도 붙인다.

이 Task의 코드는 복사본에서 모두 돌려 보았다(전체 시험, 타입 검사, 브라우저에서 슬라이더와 버튼을 1,100여 번 움직여 글자 자리 확인). 같은 코드가 작업 폴더의 `task-25.patch`에 있다. 저장소 루트에서 시험 파일만 먼저 적용해 실패를 보고, 나머지를 적용해 통과를 본다.
```bash
PATCH=.superpowers/sdd/00-overview/task-25.patch
git apply --check $PATCH                              # 걸리면 여기서 멈추고 보고한다
git apply --include='*__tests__*' $PATCH && npx vitest run src/visuals src/content   # 실패를 확인
git apply --exclude='*__tests__*' $PATCH
```
적용한 뒤 `git diff`를 처음부터 끝까지 읽으며 아래 Step과 견준다. 아래와 다른 곳이나 물리·숫자가 틀린 곳이 있으면 고치지 말고 보고한다.

- [ ] **Step 1: 식**

`src/visuals/math/em.ts`에 추가:
```ts
/** 무한 직선 전하(λ [10⁻⁸ C/m])에서 r [m] 떨어진 점의 전계 [V/m]: 2 × 9×10⁹ × λ/r */
export const lineChargeField = (lambda8: number, r: number): number => (180 * lambda8) / r;

/** 대전된 도체구의 중심에서 r(반지름의 배수)만큼 떨어진 점의 전계와 전위. 표면의 값이 1 */
export const sphereField = (r: number): number => (r < 1 ? 0 : 1 / (r * r));
export const spherePotential = (r: number): number => 1 / Math.max(r, 1);

/** 콘덴서(C [μF])를 V [V] 로 충전했을 때의 전하 [μC] 와 정전에너지 [J] */
export const capacitorCharge = (C: number, V: number): number => C * V;
export const capacitorEnergy = (C: number, V: number): number => (C * V * V) / 2 / 1e6;
```
`src/visuals/math/pw.ts`에 추가:
```ts
/** 소도체 n 개(반지름 r, 서로의 간격 s)를 묶은 복도체의 등가 반지름: ⁿ√(r·sⁿ⁻¹) */
export const bundleRadius = (n: number, r: number, s: number): number => (r * s ** (n - 1)) ** (1 / n);

/** 복도체 선로의 정수 [mH/km, μF/km]와, 단도체를 1 로 본 코로나 임계전압·송전용량. 길이는 모두 cm */
export function bundledLine(n: number, r = 1.5, s = 40, D = 800): { re: number; L: number; C: number; corona: number; power: number } {
  const line = (k: number) => {
    const re = bundleRadius(k, r, s);
    const log = Math.log10(D / re);
    // 소도체 표면의 최대 전계(전압 1 일 때): 평균 V/(k·r·ln(D/re)) 에 소도체끼리의 영향을 더한다
    const field = (1 + ((2 * r) / s) * (k - 1) * Math.sin(Math.PI / k)) / (k * r * log);
    return { re, L: 0.05 / k + 0.4605 * log, C: 0.02413 / log, field };
  };
  const [one, now] = [line(1), line(n)];
  return { re: now.re, L: now.L, C: now.C, corona: one.field / now.field, power: one.L / now.L };
}

/** 소호리액터의 L 이 공진값의 ratio 배일 때, 충전전류 I_C 를 1 로 본 리액터 전류와 지락전류(+ 는 진상, − 는 지상) */
export const petersen = (ratio: number): { il: number; ig: number } => ({ il: 1 / ratio, ig: 1 - 1 / ratio });
```
`src/visuals/math/machine.ts`에 추가:
```ts
/** 무부하 포화곡선(정격 = 1). 계자전류 If 는 3상 단락 정격전류를 내는 계자전류의 배수이고, If = 단락비 ks 에서 정격전압이 된다 */
export const openCircuitVoltage = (If: number, ks: number): number => (2.5 * If) / (If + 1.5 * ks);

/** 변압기 전압변동률 [%]: p cosθ 와 ±q sinθ(진상이면 −) */
export function regulationParts(p: number, q: number, pf: number, lead = false): { sin: number; res: number; react: number; eps: number } {
  const sin = Math.sqrt(1 - pf * pf);
  const [res, react] = [p * pf, (lead ? -1 : 1) * q * sin];
  return { sin, res, react, eps: res + react };
}

/** 최대효율이 되는 부하율 */
export const bestLoad = (iron: number, copper: number): number => Math.sqrt(iron / copper);
/** 부하율 m 에서의 효율 [%]. rated: 정격출력 [W] */
export const efficiency = (m: number, rated: number, iron: number, copper: number): number =>
  (100 * m * rated) / (m * rated + iron + m * m * copper);

/** 같은 크기의 두 전압이 deg 만큼 어긋났을 때의 차전압(전압 = 1) */
export const phaseGap = (deg: number): number => 2 * Math.sin((deg * Math.PI) / 360);
```
검산(각 `*.test.ts`에 추가한 값): 선전하 2×10⁻⁸ C/m, 1 m → 360 V/m · 콘덴서 2 μF, 100 V → 200 μC, 0.01 J · 2도체 등가 반지름 √(1.5×40) = 7.75 cm · 소호리액터 공진값 → 지락전류 0, 공진값의 3배 → 2/3 · 포화곡선은 계자전류가 단락비만큼일 때 정격전압 · p 2 %, q 3 %, 역률 0.8 → 지상 3.4 %, 진상 −0.2 % · 철손 500 W, 동손 2,000 W → 부하율 0.5 · 30° 어긋난 두 전압의 차 = 2 sin 15° = 0.518.

- [ ] **Step 2: 그림 9종**

모두 이 문서 앞쪽의 그림 규칙(폭 360, 글자 11 이상, 테마 색, 조작 2개 이하, 켜지지 않은 상태에서도 빈 절반이 없을 것)을 따른다.

| 타입 (파일) | 조작 | 보여 줄 것 | `focus` |
|---|---|---|---|
| `lineCharge` (`em/LineCharge`) | 거리 r | 왼쪽: 끝에서 본 전선과 12방향 전기력선, 반지름 r 의 점선 원. 오른쪽: E–r 곡선과 현재 점의 값. `coef`를 켜면 2를 빠뜨린 곡선과 값도 보인다 | `lines` 전기력선, `coef` 2 × 9×10⁹, `point` 현재 점 |
| `chargedSphere` (`em/ChargedSphere`) | 거리 r | 위: 도체구와 표면 전하, r 화살표. 아래: 같은 축척의 E·V 그래프(표면 값 = 1). 안에서 E = 0, V 는 표면과 같다 | `E`, `V`, `surface` 표면 전위 |
| `capacitorEnergy` (`em/CapacitorEnergy`) | C, V | V–Q 직선 아래의 넓이 = ½QV, 점선 사각형 = QV(½ 을 빠뜨린 값) | `area`, `point`, `rect` |
| `bundledConductor` (`pw/BundledConductor`) | 소도체 수 1~4 | 위: 소도체 배치와 등가 반지름의 원(같은 축척). 아래: 단도체를 1로 본 L, C, 코로나 임계전압, 송전용량 막대 | `re`, `L`, `C`, `corona`, `power` |
| `petersenCoil` (`pw/PetersenCoil`) | L(공진값의 배수) | 위: 중성점의 리액터, 3상의 대지 정전용량, 1선 지락. 아래: I_C, I_L, 남는 지락전류의 화살표. 공진값이면 0, 작으면 과보상, 크면 부족보상 | `coil`, `cap`, `fault` |
| `saturationCurve` (`mc/SaturationCurve`) | 단락비 | 무부하 포화곡선과 3상 단락곡선, 두 계자전류 I_f0·I_fs 의 길이 비 = K_s, Z_s = 1/K_s | `zs`, `ks` |
| `voltageRegulation` (`mc/VoltageRegulation`) | 지상/진상, 역률 | V₂ 끝에 p, q 를 차례로 더한 벡터와, 그것을 V₂ 방향으로 내린 p cosθ, q sinθ, ε 화살표. 진상이면 q sinθ 가 거꾸로 간다 | `p`, `q`, `eps` |
| `maxEfficiency` (`mc/MaxEfficiency`) | 부하율 m | 위: 효율 곡선. 아래: 철손(일정)과 동손 m²P_c. 두 손실이 만나는 부하율에서 효율이 가장 크다 | `iron`, `copper`, `best` |
| `parallelBank` (`mc/ParallelBank`) | 두 변압기의 결선 | 왼쪽: 두 2차 전압의 위상차와 차전압. 오른쪽: 결선 조합 4×4 표 | `shift`, `gap`, `grid` |

Δ-Y 와 Y-Δ 의 조합은 시험에서 쓰는 대로 "가능"으로 두고, 설명 줄에 변위의 방향까지 같아야 한다고 적는다.

- [ ] **Step 3: 문항과 개념 카드에 연결**

문제의 지문, 보기, 정답, 요령(`tip`)은 바꾸지 않는다. 해설 문장은 그림을 가리키는 말만 고친다(mc-q05 단계 2, mc-q09 단계 3, pw-q10 단계 2·3).

| 문항 | 새 그림 | 단계별 강조 |
|---|---|---|
| em-q02 | `{"type":"lineCharge","props":{"lambda":2,"r":1}}` | 1: `{"focus":["lines"]}` · 2: `{"focus":["coef"]}` · 3: `{"focus":["point"]}` |
| em-q03 | `{"type":"chargedSphere","props":{"r":0.5}}` | 1: `{"focus":["E"]}` · 2: `{"focus":["V"]}` · 3: `{"r":1,"focus":["surface"]}` |
| em-q05 | `{"type":"capacitorEnergy","props":{"C":2,"V":100}}` | 1: `{"focus":["area"]}` · 2: `{"focus":["point"]}` · 3: `{"focus":["rect"]}` |
| pw-q02 | `{"type":"bundledConductor","props":{"n":2}}` | 1: `{"focus":["re"]}` · 2: `{"focus":["L","power"]}` · 3: `{"focus":["C","corona"]}` |
| pw-q10 | `{"type":"petersenCoil","props":{"ratio":1}}` | 1: `{"focus":["coil","cap"]}` · 2: `{"focus":["fault"]}` · 3: `{"ratio":3,"focus":["fault"]}` |
| mc-q05 | `{"type":"saturationCurve","props":{"ks":1.25}}` | 1: `{"focus":["zs"]}` · 2: `{"focus":["ks"]}` · 3: `{"focus":["zs","ks"]}` |
| mc-q08 | `{"type":"voltageRegulation","props":{"p":2,"q":3,"pf":0.8}}` | 1: `{"focus":["p","q"]}` · 2: `{"focus":["q"]}` · 3: `{"focus":["eps"]}` |
| mc-q09 | `{"type":"maxEfficiency","props":{"iron":500,"copper":2000,"m":0.5}}` | 1: `{"focus":["iron","copper"]}` · 2: `{"focus":["best"]}` · 3: `{"m":0.25,"focus":["copper"]}` |
| mc-q11 | `{"type":"parallelBank","props":{"a":"Δ-Δ","b":"Δ-Y"}}` | 1: `{"focus":["shift"]}` · 2: `{"focus":["gap"]}` · 3: `{"b":"Y-Y","focus":["grid"]}` |

| 개념 | 더하는 탭 |
|---|---|
| em-gauss | 점전하, **선전하** (`lineCharge`), **도체구** (`chargedSphere`) |
| em-capacitance | 평행판, **정전에너지** (`capacitorEnergy`) |
| pw-line | π형 회로, 등가선간거리, **복도체** (`bundledConductor`) |
| pw-neutral | 건전상 전압, **소호리액터** (`petersenCoil`) |
| mc-sync | 벡터도, 극수와 속도, **단락비** (`saturationCurve`), 단락비의 영향 |
| mc-transformer | 등가회로, **전압변동률** (`voltageRegulation`), **최대효율** (`maxEfficiency`) |
| mc-connection | Y-Δ 결선, V결선, **병렬운전** (`parallelBank`) |

- [ ] **Step 4: 시험**

`src/visuals/__tests__/answers.test.tsx`: 그림에 문제의 답이 그대로 나오는지, 조작하면 맞는 쪽으로 바뀌는지 본다.
```tsx
import { describe, it, expect } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { getQuestion } from '../../content';
import { Visual } from '../Visual';
import type { VisualSpec } from '../../content/types';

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
    ['em-q03', 2, /V 일정/],
    ['em-q05', 1, /½QV = 0\.01 J/],
    ['pw-q02', 0, /등가 반지름/],
    ['pw-q10', 1, /지락전류 = 0/],
    ['mc-q05', 1, /= 0\.80 pu/],
    ['mc-q08', 2, /ε = 3\.4%/],
    ['mc-q09', 1, /= 0\.50/],
    ['mc-q11', 1, /병렬 불가/],
  ])('%s 단계 %i', (id, step, shown) => expect(stepText(id, step)).toMatch(shown));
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
```
`cases.ts`에 9종의 처음 상태와 끝값, 모르는 값을 더한다(모든 그림 검사가 이 목록을 돈다). `smoke.test.tsx`의 아래첨자 검사는 이미 아래첨자로 그린 글자(`I_{f0}`의 "f0")를 건너뛴다. `figures.test.tsx`의 `NEW_TYPES`에 9종을 더하고, `verify-mc.test.ts`에서 mc-q05·q08·q09·q11의 그림 값을 문제의 숫자로 고정한다.

`npx vitest run`, `npx tsc --noEmit -p .`, `npm run build` 통과를 확인한다.

- [ ] **Step 5: Commit**
```bash
git add src
git commit -m "feat: 9문항의 해설에 풀이를 그대로 보여 주는 새 도해"
```

**검토 뒤 바뀐 점(수정 1회차)** 위 Step의 코드와 다르면 아래가 맞다.
- 4도체의 등가 반지름은 그림대로 정사각형의 대각선(√2·s)까지 넣는다: ⁴√(√2·r·s³) = 19.2 cm. 선로 카드에 복도체의 등가 반지름과 인덕턴스(0.05/n) 식, 정사각형 간격의 기하평균 ⁶√2·s 를 더했다.
- 무부하 포화곡선은 처음에 직선(공극선)을 따르다가 정격전압 가까이에서 휜다: `1.12u / (1 + (1.12⁴ − 1)u⁴)^¼`, u = I_f / I_f0.
- 강조(`focus`)해도 제 색을 지운 것이 없다. 새 그림 9종은 `emphKeep`으로 색은 그대로 두고 굵고 크게 한다. 무채색인 것만 파랗게 한다.
- 20px보다 짧은 막대 화살표는 촉만 그린다(`BarArrow`).
- Δ-Y와 Y-Δ의 병렬 조건은 "권수비"가 아니라 "선간전압의 비"다. 전압변동률은 근사식(≈)으로 적는다.
- 카드의 첫 그림: 선로정수는 "등가선간거리"(π형 회로는 끝으로), 중성점 접지는 지락 상태에서 시작한다. 카드의 첫 그림을 빌려 쓰는 문항이 있으므로 첫 그림을 바꿀 때는 `visual`이 없는 문항을 함께 본다.
- `answers.test.tsx`는 설명 줄만이 아니라 그림 속의 곡선·화살표·막대·표를 눈금에 견주어 잰다. 일부러 넣은 틀린 값 19가지를 모두 잡는지 확인했다.
