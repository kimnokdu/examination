# 07 · 도해 보강 (Task 19–23) — 2026-12-22 추가

전 과목을 점검해 보니 38문항은 풀이와 맞는 그림이 없고(그림 없음 35, 관계없는 그림 3), 개념 카드 6개에도 그림이 없다. "기출문제와 그에 따른 시각적인 해설"이라는 요구와 설계 문서 성공 기준 2(단계별 풀이를 도해와 함께 본다)를 채우기 위해 도해를 추가한다.

공통 제약은 `00-overview.md`의 Global Constraints를 따른다. 실행 순서: 19 → 20 → 21 → 22 → 23 (공통 부품을 19가 만들고, 23이 전체 검사를 켠다). 모두 Task 17·18보다 먼저 한다.

**도해 공통 규칙 (모든 새 도해)**
- 파일 하나 = 도해 하나 = `VisualType` 하나. 위치는 `src/visuals/<과목>/이름.tsx`. 여러 화면이 한 도해 안에서 바뀌면 props로 고른다.
- `<Figure viewBox title caption controls>`로 감싼다. `viewBox` 폭은 360, 높이는 290 이하. 글자는 11 이상, `fontSize` 속성으로 쓴다. 글자에 `transform`·`<tspan>`을 쓰지 않는다(글자 배치 검사가 읽지 못한다).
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
