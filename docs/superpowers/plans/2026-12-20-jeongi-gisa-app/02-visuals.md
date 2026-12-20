# 02 · 도해 (Task 5~6)

공통 제약은 `00-overview.md`의 Global Constraints를 따른다.

**도해 공통 규칙**
- 모든 도해는 `<Figure>`로 감싼 SVG(`viewBox` 고정, `width:100%`) + 아래쪽 조작 UI(`<Slider>`·토글 버튼) + 한 줄 캡션(현재 수치).
- props는 `{...spec.props, ...step.highlight}`로 병합되어 들어온다. 즉 `highlight`는 "부분 props 덮어쓰기"다. 모든 도해는 `focus?: string[]`를 받아 해당 요소를 강조색(`var(--accent)`, 굵은 선)으로, 나머지는 기본색으로 그린다.
- 슬라이더 등 내부 상태는 `useSyncedState(propValue)`로 만들어 props가 바뀌면(해설 단계 이동) 다시 맞춘다.
- 색: 선 `var(--text)`, 보조선 `var(--line)`, 강조 `var(--accent)`, 전압 계열 `var(--cc)`, 전류 계열 `var(--pw)`, 양전하 `var(--bad)`, 음전하 `var(--accent)`.
- 텍스트 라벨은 SVG `<text>`(수식 대신 유니코드: θ, δ, ζ, ω, √, ², ·).
- 알 수 없는 `mode`/`template`이면 기본 모드로 그린다(크래시 금지).

### Task 5: 도해 공통 + 제어·회로·파형 도해 5종

**Files:**
- Create: `src/visuals/types.ts`, `src/visuals/common/Figure.tsx`, `src/visuals/common/Slider.tsx`, `src/visuals/common/Arrow.tsx`, `src/visuals/common/useSyncedState.ts`, `src/visuals/Visual.tsx`, `src/visuals/registry.ts`, `src/visuals/math/control.ts`, `src/visuals/math/rectifier.ts`, `src/visuals/Phasor.tsx`, `src/visuals/Circuit.tsx`, `src/visuals/Waveform.tsx`, `src/visuals/StepResponse.tsx`, `src/visuals/Bode.tsx`
- Test: `src/visuals/__tests__/control.test.ts`, `src/visuals/__tests__/rectifier.test.ts`, `src/visuals/__tests__/smoke.test.tsx`
- Modify: `src/content/__tests__/integrity.test.ts` (도해 타입 등록 검사 추가)

**Interfaces:**
- Consumes: `VisualSpec`, `VisualType` (Task 2)
- Produces:
  - `VisualBaseProps { focus?: string[] }`, `isFocus(focus, key): boolean`
  - `<Figure title? caption? controls? viewBox children>`, `<Slider label min max step value onChange format?>`, `<Arrow x1 y1 x2 y2 color? width? dashed? label?>`, `useSyncedState<T>(v): [T, (v:T)=>void]`
  - `visualRegistry: Partial<Record<VisualType, ComponentType<any>>>` (Task 6에서 나머지 등록 후 `Record`로 완성)
  - `<Visual spec override? />`
  - control: `dampingKind`, `overshoot`, `firstOrderStep`, `secondOrderStep`, `bodeType1`, `bodeFirstOrder`, `phaseCrossover`, `gainCrossover`, `gainMarginDb`, `phaseMarginDeg`
  - rectifier: `RectifierKind`, `averageDc(kind, E, alphaDeg?)`, `rectifiedSample(kind, theta, alphaDeg?)`

- [ ] **Step 1: 수학 헬퍼 테스트 작성**

`src/visuals/__tests__/control.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import {
  dampingKind, overshoot, firstOrderStep, secondOrderStep,
  bodeType1, bodeFirstOrder, phaseCrossover, gainCrossover, gainMarginDb, phaseMarginDeg,
} from '../math/control';

describe('2차계', () => {
  it('감쇠 분류', () => {
    expect(dampingKind(0)).toBe('undamped');
    expect(dampingKind(0.5)).toBe('under');
    expect(dampingKind(1)).toBe('critical');
    expect(dampingKind(2)).toBe('over');
  });
  it('최대 오버슈트 ζ=0.5 → 16.3%', () => {
    expect(overshoot(0.5)).toBeCloseTo(0.163, 3);
    expect(overshoot(1)).toBe(0);
  });
  it('계단응답은 0에서 시작해 1로 수렴', () => {
    for (const z of [0.2, 0.5, 1, 2]) {
      expect(secondOrderStep(0, z, 4)).toBeCloseTo(0, 6);
      expect(secondOrderStep(20, z, 4)).toBeCloseTo(1, 3);
    }
  });
  it('부족제동 최대값 = 1 + Mp', () => {
    const z = 0.5, wn = 4, tp = Math.PI / (wn * Math.sqrt(1 - z * z));
    expect(secondOrderStep(tp, z, wn)).toBeCloseTo(1 + overshoot(z), 6);
  });
  it('1차계 t=τ 에서 63.2%', () => {
    expect(firstOrderStep(2, 2)).toBeCloseTo(0.632, 3);
  });
});

describe('보드선도', () => {
  it('K/(s(1+sT1)(1+sT2)) 위상교차 주파수 = 1/√(T1T2)', () => {
    expect(phaseCrossover(1, 0.5)).toBeCloseTo(Math.SQRT2, 9);
    expect(bodeType1(1, 1, 0.5, Math.SQRT2).phaseDeg).toBeCloseTo(-180, 6);
  });
  it('K=1, T1=1, T2=0.5 → 이득여유 20log3 = 9.54 dB', () => {
    expect(gainMarginDb(1, 1, 0.5)).toBeCloseTo(9.542, 2);
  });
  it('이득교차점에서 이득 0 dB, 위상여유 양수', () => {
    const wc = gainCrossover(1, 1, 0.5);
    expect(bodeType1(1, 1, 0.5, wc).magDb).toBeCloseTo(0, 4);
    expect(phaseMarginDeg(1, 1, 0.5)).toBeGreaterThan(0);
  });
  it('1차 지연요소 절점에서 −3 dB, −45°', () => {
    const r = bodeFirstOrder(1, 0.1, 10);
    expect(r.magDb).toBeCloseTo(-3.01, 2);
    expect(r.phaseDeg).toBeCloseTo(-45, 6);
  });
});
```

`src/visuals/__tests__/rectifier.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { averageDc, rectifiedSample } from '../math/rectifier';

describe('정류', () => {
  it('직류 평균값 공식', () => {
    expect(averageDc('half', 100)).toBeCloseTo(45, 6);
    expect(averageDc('full', 100)).toBeCloseTo(90, 6);
    expect(averageDc('threeHalf', 100)).toBeCloseTo(117, 6);
    expect(averageDc('threeFull', 200, 60)).toBeCloseTo(135, 6);
    expect(averageDc('full', 100, 90)).toBeCloseTo(45, 6);
  });
  it('파형 샘플', () => {
    expect(rectifiedSample('half', Math.PI / 2)).toBeCloseTo(1);
    expect(rectifiedSample('half', (3 * Math.PI) / 2)).toBe(0);
    expect(rectifiedSample('full', (3 * Math.PI) / 2)).toBeCloseTo(1);
    expect(rectifiedSample('full', Math.PI / 6, 60)).toBe(0);
    expect(rectifiedSample('threeFull', 0)).toBeGreaterThan(1.49);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- src/visuals`
Expected: FAIL — 모듈 없음.

- [ ] **Step 3: 수학 헬퍼 구현**

`src/visuals/math/control.ts`
```ts
export type DampingKind = 'undamped' | 'under' | 'critical' | 'over';
const DEG = 180 / Math.PI;

export function dampingKind(zeta: number): DampingKind {
  if (zeta <= 0) return 'undamped';
  if (Math.abs(zeta - 1) < 1e-9) return 'critical';
  return zeta < 1 ? 'under' : 'over';
}

export function overshoot(zeta: number): number {
  if (zeta <= 0) return 1;
  if (zeta >= 1) return 0;
  return Math.exp((-zeta * Math.PI) / Math.sqrt(1 - zeta * zeta));
}

export function firstOrderStep(t: number, tau: number): number {
  return t <= 0 ? 0 : 1 - Math.exp(-t / tau);
}

export function secondOrderStep(t: number, zeta: number, wn: number): number {
  if (t <= 0) return 0;
  switch (dampingKind(zeta)) {
    case 'undamped':
      return 1 - Math.cos(wn * t);
    case 'under': {
      const k = Math.sqrt(1 - zeta * zeta);
      return 1 - (Math.exp(-zeta * wn * t) * Math.sin(wn * k * t + Math.acos(zeta))) / k;
    }
    case 'critical':
      return 1 - (1 + wn * t) * Math.exp(-wn * t);
    case 'over': {
      const r = Math.sqrt(zeta * zeta - 1);
      const s1 = -wn * (zeta - r);
      const s2 = -wn * (zeta + r);
      return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2);
    }
  }
}

/** G(jω) = K / (jω (1+jωT1)(1+jωT2)) */
export function bodeType1(K: number, T1: number, T2: number, w: number) {
  const mag = K / (w * Math.hypot(1, w * T1) * Math.hypot(1, w * T2));
  return { magDb: 20 * Math.log10(mag), phaseDeg: -90 - (Math.atan(w * T1) + Math.atan(w * T2)) * DEG };
}

/** G(jω) = K / (1+jωT) */
export function bodeFirstOrder(K: number, T: number, w: number) {
  return { magDb: 20 * Math.log10(K / Math.hypot(1, w * T)), phaseDeg: -Math.atan(w * T) * DEG };
}

export function phaseCrossover(T1: number, T2: number): number {
  return 1 / Math.sqrt(T1 * T2);
}

export function gainMarginDb(K: number, T1: number, T2: number): number {
  return -bodeType1(K, T1, T2, phaseCrossover(T1, T2)).magDb;
}

export function gainCrossover(K: number, T1: number, T2: number): number {
  let lo = 1e-4;
  let hi = 1e4;
  for (let i = 0; i < 200; i++) {
    const mid = Math.sqrt(lo * hi);
    if (bodeType1(K, T1, T2, mid).magDb > 0) lo = mid; else hi = mid;
  }
  return Math.sqrt(lo * hi);
}

export function phaseMarginDeg(K: number, T1: number, T2: number): number {
  return 180 + bodeType1(K, T1, T2, gainCrossover(K, T1, T2)).phaseDeg;
}
```

`src/visuals/math/rectifier.ts`
```ts
export type RectifierKind = 'half' | 'full' | 'threeHalf' | 'threeFull';
const TAU = Math.PI * 2;
const mod = (x: number, m: number) => ((x % m) + m) % m;

export function averageDc(kind: RectifierKind, E: number, alphaDeg = 0): number {
  const c = Math.cos((alphaDeg * Math.PI) / 180);
  switch (kind) {
    case 'half': return (0.45 * E * (1 + c)) / 2;
    case 'full': return (0.9 * E * (1 + c)) / 2;
    case 'threeHalf': return 1.17 * E * c;
    case 'threeFull': return 1.35 * E * c;
  }
}

/** 상전압 최대값 1 기준 출력 순시값. α는 단상(half/full)에만 적용. */
export function rectifiedSample(kind: RectifierKind, theta: number, alphaDeg = 0): number {
  const a = (alphaDeg * Math.PI) / 180;
  const p = [0, -TAU / 3, TAU / 3].map((s) => Math.sin(theta + s));
  switch (kind) {
    case 'half': { const ph = mod(theta, TAU); return ph >= a && ph <= Math.PI ? Math.sin(ph) : 0; }
    case 'full': { const ph = mod(theta, Math.PI); return ph >= a ? Math.sin(ph) : 0; }
    case 'threeHalf': return Math.max(...p);
    case 'threeFull': return Math.max(...p) - Math.min(...p);
  }
}
```

- [ ] **Step 4: 수학 테스트 통과 확인**

Run: `npm test -- src/visuals/__tests__/control.test.ts src/visuals/__tests__/rectifier.test.ts`
Expected: PASS (control 9, rectifier 2)

- [ ] **Step 5: 공통 컴포넌트·Visual 래퍼 구현**

`src/visuals/types.ts`
```ts
export interface VisualBaseProps { focus?: string[] }
export const isFocus = (focus: string[] | undefined, key: string) => !!focus?.includes(key);
```

`src/visuals/common/useSyncedState.ts`
```ts
import { useEffect, useState } from 'react';
export function useSyncedState<T>(value: T): [T, (v: T) => void] {
  const [s, setS] = useState(value);
  useEffect(() => setS(value), [value]);
  return [s, setS];
}
```

`src/visuals/common/Figure.tsx`
```tsx
import type { ReactNode } from 'react';
export function Figure({ viewBox, title, caption, controls, children }: {
  viewBox: string; title?: string; caption?: ReactNode; controls?: ReactNode; children: ReactNode;
}) {
  return (
    <figure className="viz">
      <svg viewBox={viewBox} role="img" aria-label={title ?? '도해'} className="viz-svg">{children}</svg>
      {controls && <div className="viz-controls">{controls}</div>}
      {caption && <figcaption className="viz-caption">{caption}</figcaption>}
    </figure>
  );
}
```

`src/visuals/common/Slider.tsx`
```tsx
export function Slider({ label, min, max, step, value, onChange, format = (v) => String(v) }: {
  label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  return (
    <label className="viz-slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{format(value)}</output>
    </label>
  );
}
```

`src/visuals/common/Arrow.tsx` — `<line>`에 화살촉 `<polygon>`을 끝점 방향으로 그린다(마커 id 충돌 방지를 위해 marker 미사용). `label`이 있으면 끝점 바깥 8px에 `<text>`.
```tsx
export function Arrow({ x1, y1, x2, y2, color = 'currentColor', width = 2, dashed = false, label, head = 9 }: {
  x1: number; y1: number; x2: number; y2: number; color?: string; width?: number; dashed?: boolean; label?: string; head?: number;
}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const h = Math.min(head, len * 0.4);
  const bx = x2 - h * Math.cos(ang), by = y2 - h * Math.sin(ang);
  const px = (h / 2) * Math.sin(ang), py = (h / 2) * Math.cos(ang);
  return (
    <g stroke={color} fill={color}>
      <line x1={x1} y1={y1} x2={bx} y2={by} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} />
      {len > 1 && <polygon points={`${x2},${y2} ${bx + px},${by - py} ${bx - px},${by + py}`} stroke="none" />}
      {label && <text x={x2 + 8 * Math.cos(ang)} y={y2 + 8 * Math.sin(ang) + 4} fontSize="13" stroke="none" textAnchor={Math.cos(ang) < -0.3 ? 'end' : 'start'}>{label}</text>}
    </g>
  );
}
```

`src/visuals/Visual.tsx`
```tsx
import { Component, type ReactNode } from 'react';
import type { VisualSpec } from '../content/types';
import { visualRegistry } from './registry';

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="muted">도해를 표시할 수 없습니다.</p> : this.props.children; }
}

export function Visual({ spec, override }: { spec: VisualSpec; override?: Record<string, unknown> }) {
  const C = visualRegistry[spec.type];
  if (!C) return null;
  return <Boundary><C {...spec.props} {...override} /></Boundary>;
}
```

`theme.css` 추가: `.viz { margin: 8px 0 12px; } .viz-svg { width: 100%; height: auto; max-height: 340px; display: block; color: var(--text); } .viz-controls { display: grid; gap: 6px; margin-top: 6px; } .viz-slider { display: grid; grid-template-columns: 5.5em 1fr 4.5em; align-items: center; gap: 8px; font-size: .85rem; } .viz-caption { font-size: .85rem; color: var(--muted); margin-top: 4px; } .seg { display: inline-flex; gap: 4px; flex-wrap: wrap; } .seg button { min-height: 34px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); color: var(--text); } .seg button[aria-pressed='true'] { background: var(--accent); color: #fff; border-color: var(--accent); }`

- [ ] **Step 6: 도해 5종 구현**

각 컴포넌트는 `VisualBaseProps &` 아래 props를 받는다. 기본값은 괄호 안.

**`Phasor.tsx`** — `{ mode?: 'vi'|'power'|'threePhase'|'rlc'|'syncGen'|'groundFault' ('vi'); angleDeg?: number (30); improveDeg?: number; xs?: number (0.6); showOperator?: boolean }` viewBox `0 0 360 260`, 원점 (120,140), 단위 길이 100px.
- `vi`: V(전압, x축) 화살표, I는 `-angleDeg`(지상 양수) 방향 0.8 길이, θ 호와 라벨, P(=I의 V방향 성분 점선 투영), Q(수직 성분 점선). 슬라이더 "위상각 θ" −90~90, 캡션 `cosθ = 0.866 · P = VI cosθ · Q = VI sinθ (지상)`. focus 키: `V`,`I`,`P`,`Q`,`theta`.
- `power`: 전력 삼각형 P(수평)·Q(수직)·S(빗변). `improveDeg`가 있으면 개선 후 S′와 Q′, 그 차이 Qc를 강조 막대로. 슬라이더 θ1 0~80, (improveDeg 있으면) θ2. 캡션 `Qc = P(tanθ1 − tanθ2) = 0.58P` 같은 수치. focus: `P`,`Q`,`S`,`Qc`.
- `threePhase`: Va(0°), Vb(−120°), Vc(120°) 상전압, 토글 "선간전압 보기"로 Vab = Va − Vb 화살표(길이 √3배, Va보다 30° 앞섬)와 라벨 `√3·Vp ∠30°`. `showOperator`이면 a(120°)·a²(240°) 회전 호 표시. focus: `phase`,`line`,`operator`.
- `rlc`: I 기준(x축), VR(동상), VL(+90°), VC(−90°), 합성 V. 슬라이더 XL, XC(0~2). 캡션 `XL>XC: 유도성(지상)` 등. focus: `VR`,`VL`,`VC`,`V`.
- `syncGen`: V(x축), I(−θ), jXsI(I에 +90°, 길이 xs·|I|)를 V 끝에서 그림, E = V + jXsI, 부하각 δ 호. 슬라이더 θ, Xs. 캡션 `E = 1.38 · δ = 20.3°`. focus: `V`,`I`,`jXI`,`E`,`delta`.
- `groundFault`: 토글 "정상/1선 지락(a상)". 정상: 중성점 N=대지 G, 대지전압 = 상전압. 지락: G가 a상 끝점으로 이동, Vb·Vc의 대지전압 화살표(G→b, G→c)를 강조하고 라벨 `√3배`. focus: `neutral`,`healthy`.

**`Circuit.tsx`** — `{ template?: 'rlcSeries'|'rlcParallel'|'transformerEq'|'wyeDelta'|'dcShunt'|'rlStep' ('rlcSeries') }` viewBox `0 0 360 200`. 기호 헬퍼(같은 파일 안 내부 함수): `Resistor`(지그재그), `Inductor`(반원 4개), `Capacitor`(평행판), `Source`(원+~), `Wire`(polyline), `Ground`. 각 소자에 id를 주고 `focus`에 id가 있으면 강조.
- `rlcSeries`: 교류전원–R–L–C 직렬 루프. ids `R`,`L`,`C`,`source`.
- `rlcParallel`: 전원과 R·L·C 병렬 가지. ids 같음.
- `transformerEq`: 1차 r1·x1 → 여자 어드미턴스 g0·b0(병렬) → r2′·x2′ → 부하. 라벨 `a²r₂`, `a²x₂`. ids `r1`,`x1`,`g0`,`b0`,`r2`,`x2`,`load`.
- `wyeDelta`: 왼쪽 Y(상전압 Vp·선간 VL=√3Vp 라벨), 오른쪽 Δ(상전류 Ip·선전류 IL=√3Ip 라벨). ids `Y`,`D`.
- `dcShunt`: 전기자(원+A)·Ra, 분권 계자 Rf 병렬, 단자전압 V, 전류 Ia·If·I 화살표. ids `Ra`,`Rf`,`armature`.
- `rlStep`: 직류전원 E–스위치–R–L 직렬, 시정수 라벨 `τ = L/R`. ids `R`,`L`,`switch`.

**`Waveform.tsx`** — `{ mode?: 'phase'|'rectifier'|'resonance' ('phase'); phaseDeg?: number (30); labels?: [string,string] (['v','i']); rectifier?: RectifierKind ('full'); alphaDeg?: number (0); q?: number (5) }` viewBox `0 0 360 200`, 가로 2주기(0~4π).
- `phase`: 두 정현파(두 번째는 `phaseDeg`만큼 지연), 최대값 Vm 점선과 실효값 `Vm/√2` 점선. 슬라이더 위상차 −90~90. focus: `rms`,`phase`.
- `rectifier`: 입력(옅은 선)과 `rectifiedSample` 출력(굵은 선, 면적 채움), 평균값 수평 점선과 라벨. 버튼 4개(단상반파/단상전파/3상반파/3상전파), 단상일 때만 슬라이더 α 0~150. 캡션 `Ed = 0.9E·(1+cosα)/2 = 0.90E`. focus: `output`,`average`.
- `resonance`: 가로축 f/f0 0~2, 세로축 전류 비 `1/√(1+Q²(x−1/x)²)`, f0 수직선, 반전력(0.707) 대역폭 표시. 슬라이더 Q 1~20. 캡션 `대역폭 = f0/Q`. focus: `f0`,`bandwidth`.

**`StepResponse.tsx`** — `{ order?: 1|2 (2); tau?: number (1); zeta?: number (0.5); wn?: number (4) }` viewBox `0 0 360 220`, 가로 시간축(1차: 0~5τ, 2차: 0~10/ωn 이상 정정될 만큼 `max(8/(ζωn), 6/ωn)` 상한 12/ωn), 세로 0~2.
- 1차: `firstOrderStep`, t=τ 지점 63.2% 점선 표시. 슬라이더 τ 0.2~3. focus: `tau`,`final`.
- 2차: `secondOrderStep`, 최종값 1 점선, 부족제동이면 최대값 점과 `Mp = 16.3%` 라벨. 슬라이더 ζ 0~2(0.05), ωn 1~10. 캡션: 감쇠 분류 한글(`부족제동`/`임계제동`/`과제동`/`무제동`) + `Mp`. focus: `overshoot`,`peak`,`final`.

**`Bode.tsx`** — `{ model?: 'type1third'|'firstOrder' ('type1third'); K?: number (1); T1?: number (1); T2?: number (0.5); T?: number (0.1) }` viewBox `0 0 360 300`, 위 이득(dB) 아래 위상(°) 두 그래프, 가로 로그축 0.01~100(type1third) / 0.1/T~100/T(firstOrder), 격자.
- `type1third`: `bodeType1` 곡선, 이득교차 ωgc·위상교차 ωpc 수직선, 이득여유 GM(ωpc에서 0 dB까지 세로 화살표)·위상여유 PM(ωgc에서 −180°까지) 라벨. 슬라이더 K 0.1~10(로그 느낌 0.1 단위). 캡션 `GM = 9.5 dB · PM = 32° → 안정`(GM≤0이면 `불안정`).
- `firstOrder`: 절점 ω=1/T 표시, −3 dB·−45° 점, 기울기 라벨 `−20 dB/dec`. 슬라이더 T.
- focus: `gain`,`phase`,`gm`,`pm`,`corner`.

`src/visuals/registry.ts`
```ts
import type { ComponentType } from 'react';
import type { VisualType } from '../content/types';
import Phasor from './Phasor';
import Circuit from './Circuit';
import Waveform from './Waveform';
import StepResponse from './StepResponse';
import Bode from './Bode';

export const visualRegistry: Partial<Record<VisualType, ComponentType<any>>> = {
  phasor: Phasor, circuit: Circuit, waveform: Waveform, stepResponse: StepResponse, bode: Bode,
};
```

- [ ] **Step 7: 스모크 테스트 작성·실행**

`src/visuals/__tests__/smoke.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Visual } from '../Visual';
import type { VisualSpec } from '../../content/types';

export const SMOKE_CASES: VisualSpec[] = [
  ...['vi', 'power', 'threePhase', 'rlc', 'syncGen', 'groundFault', 'unknown'].map((mode) => ({ type: 'phasor' as const, props: { mode, improveDeg: 20 } })),
  ...['rlcSeries', 'rlcParallel', 'transformerEq', 'wyeDelta', 'dcShunt', 'rlStep', 'unknown'].map((template) => ({ type: 'circuit' as const, props: { template } })),
  ...['phase', 'rectifier', 'resonance'].map((mode) => ({ type: 'waveform' as const, props: { mode } })),
  ...['half', 'threeHalf', 'threeFull'].map((rectifier) => ({ type: 'waveform' as const, props: { mode: 'rectifier', rectifier, alphaDeg: 30 } })),
  { type: 'stepResponse', props: { order: 1 } },
  ...[0, 0.5, 1, 2].map((zeta) => ({ type: 'stepResponse' as const, props: { order: 2, zeta } })),
  { type: 'bode', props: { model: 'type1third', K: 1 } },
  { type: 'bode', props: { model: 'type1third', K: 5 } },
  { type: 'bode', props: { model: 'firstOrder', K: 1, T: 0.1 } },
];

describe('도해 스모크', () => {
  it.each(SMOKE_CASES.map((s) => [JSON.stringify(s), s] as const))('%s', (_, spec) => {
    const { container } = render(<Visual spec={spec} override={{ focus: ['V', 'R', 'output', 'overshoot', 'gm'] }} />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });
});
```

Run: `npm test -- src/visuals`
Expected: PASS

- [ ] **Step 8: Commit** (도해 등록 무결성 검사는 11종이 모두 등록되는 Task 6에서 추가)

```
git add -A
git commit -m "feat: 도해 공통 컴포넌트와 페이저·회로·파형·응답·보드선도"
```

---

### Task 6: 전자기·기기·송전·접지·이격거리 도해 6종

**Files:**
- Create: `src/visuals/math/field.ts`, `src/visuals/math/machine.ts`, `src/visuals/math/clearance.ts`, `src/visuals/ElectricField.tsx`, `src/visuals/MagneticField.tsx`, `src/visuals/TorqueSlip.tsx`, `src/visuals/TransmissionLine.tsx`, `src/visuals/Grounding.tsx`, `src/visuals/Clearance.tsx`
- Modify: `src/visuals/registry.ts`(11종 모두 등록, 타입을 `Record<VisualType, ComponentType<any>>`로), `src/visuals/__tests__/smoke.test.tsx`(케이스 추가), `src/content/__tests__/integrity.test.ts`(등록 검사)
- Test: `src/visuals/__tests__/field.test.ts`, `machine.test.ts`, `clearance.test.ts`

**Interfaces:**
- Consumes: Task 5 공통(`Figure`, `Slider`, `Arrow`, `useSyncedState`, `isFocus`)
- Produces:
  - field: `Charge { q; x; y }`, `fieldAt(charges, x, y) → { ex, ey }`, `traceFieldLine(charges, start, opts, direction?) → {x,y}[]`, `seedPoints(c, n, r?)`
  - machine: `inductionTorque(s, r2, x?, k?)`, `maxTorqueSlip(r2, x?)`, `maxTorque(x?, k?)`
  - clearance: `specialHvHeight(kv, mountain?)`
  - `visualRegistry: Record<VisualType, ComponentType<any>>`

- [ ] **Step 1: 수학 헬퍼 테스트 작성**

`src/visuals/__tests__/field.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { fieldAt, traceFieldLine, seedPoints } from '../math/field';

const bounds = { minX: -3, maxX: 3, minY: -2, maxY: 2 };

describe('전기력선', () => {
  it('양전하 오른쪽 점의 전계는 +x 방향', () => {
    const { ex, ey } = fieldAt([{ q: 1, x: 0, y: 0 }], 1, 0);
    expect(ex).toBeCloseTo(1);
    expect(ey).toBeCloseTo(0);
  });
  it('쌍극자: 양전하에서 출발한 선은 음전하 근처에서 끝난다', () => {
    const charges = [{ q: 1, x: -1, y: 0 }, { q: -1, x: 1, y: 0 }];
    const pts = traceFieldLine(charges, { x: -0.9, y: 0.05 }, { bounds });
    const end = pts[pts.length - 1];
    expect(Math.hypot(end.x - 1, end.y)).toBeLessThan(0.1);
  });
  it('단일 양전하의 선은 영역 밖으로 나간다', () => {
    const pts = traceFieldLine([{ q: 1, x: 0, y: 0 }], { x: 0.1, y: 0 }, { bounds });
    expect(pts[pts.length - 1].x).toBeGreaterThan(2.9);
  });
  it('seedPoints는 전하 둘레에 n개', () => {
    const s = seedPoints({ q: 1, x: 0, y: 0 }, 8, 0.1);
    expect(s).toHaveLength(8);
    for (const p of s) expect(Math.hypot(p.x, p.y)).toBeCloseTo(0.1);
  });
});
```

`src/visuals/__tests__/machine.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { inductionTorque, maxTorqueSlip, maxTorque } from '../math/machine';

describe('토크-슬립', () => {
  it('최대토크는 s = r2/x 에서 k/(2x)', () => {
    expect(maxTorqueSlip(0.2)).toBeCloseTo(0.2);
    expect(inductionTorque(0.2, 0.2)).toBeCloseTo(maxTorque());
  });
  it('비례추이: r2를 3배 하면 최대토크 슬립 3배, 최대토크 불변, 기동토크 증가', () => {
    expect(maxTorqueSlip(0.6)).toBeCloseTo(0.6);
    expect(inductionTorque(0.6, 0.6)).toBeCloseTo(inductionTorque(0.2, 0.2));
    expect(inductionTorque(1, 0.6)).toBeGreaterThan(inductionTorque(1, 0.2));
  });
  it('동기속도(s=0)에서 토크 0', () => {
    expect(inductionTorque(0, 0.2)).toBe(0);
  });
});
```

`src/visuals/__tests__/clearance.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { specialHvHeight } from '../math/clearance';

describe('특고압 가공전선 높이 (KEC 333.7)', () => {
  it('35 kV 이하 5 m', () => expect(specialHvHeight(22.9)).toBe(5));
  it('35 kV 초과 160 kV 이하 6 m, 산지 5 m', () => {
    expect(specialHvHeight(154)).toBe(6);
    expect(specialHvHeight(154, true)).toBe(5);
  });
  it('160 kV 초과는 10 kV 단수마다 0.12 m 가산', () => {
    expect(specialHvHeight(345)).toBeCloseTo(8.28, 6);
    expect(specialHvHeight(345, true)).toBeCloseTo(7.28, 6);
    expect(specialHvHeight(765)).toBeCloseTo(13.32, 6);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- src/visuals/__tests__/field.test.ts src/visuals/__tests__/machine.test.ts src/visuals/__tests__/clearance.test.ts`
Expected: FAIL — 모듈 없음.

- [ ] **Step 3: 수학 헬퍼 구현**

`src/visuals/math/field.ts`
```ts
export interface Charge { q: number; x: number; y: number }
export interface Point { x: number; y: number }
export interface TraceOptions {
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  step?: number; maxSteps?: number; stopRadius?: number;
}

export function fieldAt(charges: readonly Charge[], x: number, y: number) {
  let ex = 0;
  let ey = 0;
  for (const c of charges) {
    const dx = x - c.x;
    const dy = y - c.y;
    const r2 = dx * dx + dy * dy;
    if (r2 < 1e-12) continue;
    const r3 = r2 * Math.sqrt(r2);
    ex += (c.q * dx) / r3;
    ey += (c.q * dy) / r3;
  }
  return { ex, ey };
}

export function traceFieldLine(charges: readonly Charge[], start: Point, opts: TraceOptions, direction: 1 | -1 = 1): Point[] {
  const { bounds, step = 0.02, maxSteps = 2000, stopRadius = 0.08 } = opts;
  const dir = (px: number, py: number) => {
    const { ex, ey } = fieldAt(charges, px, py);
    const m = Math.hypot(ex, ey);
    return m < 1e-12 ? null : { dx: (direction * ex) / m, dy: (direction * ey) / m };
  };
  const pts: Point[] = [{ ...start }];
  let { x, y } = start;
  for (let i = 0; i < maxSteps; i++) {
    const d1 = dir(x, y);
    if (!d1) break;
    const d2 = dir(x + (d1.dx * step) / 2, y + (d1.dy * step) / 2);
    if (!d2) break;
    x += d2.dx * step;
    y += d2.dy * step;
    pts.push({ x, y });
    if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) break;
    if (charges.some((c) => Math.sign(c.q) === -direction && Math.hypot(x - c.x, y - c.y) < stopRadius)) break;
  }
  return pts;
}

export function seedPoints(c: Charge, n: number, r = 0.1): Point[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) };
  });
}
```

`src/visuals/math/machine.ts`
```ts
/** 간이 등가회로(r1 무시): T = k·(r2/s) / ((r2/s)² + x²) */
export function inductionTorque(s: number, r2: number, x = 1, k = 1): number {
  if (s <= 0) return 0;
  const a = r2 / s;
  return (k * a) / (a * a + x * x);
}
export const maxTorqueSlip = (r2: number, x = 1) => r2 / x;
export const maxTorque = (x = 1, k = 1) => k / (2 * x);
```

`src/visuals/math/clearance.ts`
```ts
/** KEC 333.7 특고압 가공전선 지표상 높이(일반 장소 / 산지 등 사람이 쉽게 들어갈 수 없는 곳) */
export function specialHvHeight(kv: number, mountain = false): number {
  if (kv <= 35) return 5;
  const base = mountain ? 5 : 6;
  if (kv <= 160) return base;
  const steps = Math.ceil((kv - 160) / 10 - 1e-9);
  return Math.round((base + steps * 0.12) * 100) / 100;
}
```

- [ ] **Step 4: 수학 테스트 통과 확인**

Run: 위 Step 2 명령
Expected: PASS (field 4, machine 3, clearance 3)

- [ ] **Step 5: 도해 6종 구현**

**`ElectricField.tsx`** — `{ mode?: 'pointCharges'|'parallelPlate'|'image' ('pointCharges'); distance?: number (1) }` viewBox `0 0 360 240`, 수학 좌표 x∈[−3,3], y∈[−2,2] → px 변환(60px/단위).
- `pointCharges`: 전하 2개((−1,0) +Q, (1,0)), 토글 "두 번째 전하: +Q / −Q". 양전하마다 `seedPoints` 16개 → `traceFieldLine`(음전하만 있는 경우는 −방향)으로 경로를 `<polyline>`; 선 중간에 작은 방향 화살촉. 전하가 하나만 양이면 쌍극자, 둘 다 양이면 반발 패턴. 단일 전하의 등전위 원(점선) 3개. 캡션 `F = 9×10⁹·Q₁Q₂/r²`. focus: `lines`,`equip`,`force`(두 전하 사이 힘 화살표 표시).
- `parallelPlate`: 위 +σ 판, 아래 −σ 판, 사이 균일한 아래 방향 화살표 7개, 판 간격 d 치수선. 슬라이더 d 0.5~2 → 캡션 `C = εS/d → d가 2배면 C는 1/2`. focus: `plates`,`lines`.
- `image`: 왼쪽 접지 무한평면(빗금), 실제 +Q (distance, 0), 영상 −Q(−distance, 0, 점선 원), 평면 오른쪽 영역에만 전기력선(평면에 수직으로 들어감). 슬라이더 거리 d 0.5~2. 캡션 `F = Q²/(16πε₀d²) (흡인력)`. focus: `image`,`force`,`lines`.

**`MagneticField.tsx`** — `{ mode?: 'wire'|'solenoid'|'parallelWires'|'movingConductor' ('wire'); r?: number (1) }` viewBox `0 0 360 240`.
- `wire`: 단면의 도선(⊙ 나오는 전류 / ⊗ 들어가는 전류 토글), 동심원 자력선 4개와 원 위 회전 방향 화살촉(앙페르 오른나사), 반지름 r 점선과 점. 슬라이더 r 0.5~3 → 캡션 `H = I/(2πr)`과 r 비율 표시. focus: `field`,`r`.
- `solenoid`: 옆에서 본 코일(⊙/⊗ 단면 줄), 내부 평행 자력선(왼→오) 화살표, 외부 약한 귀환선(점선). 캡션 `내부 H = nI (n: 1 m당 권수), 외부 ≈ 0`. focus: `field`.
- `parallelWires`: 두 도선 단면, 토글 "같은 방향 / 반대 방향", 힘 화살표(같은 방향이면 서로 끌어당김, 반대면 밀어냄), 간격 r 치수. 캡션 `F = 2I₁I₂/r ×10⁻⁷ N/m`. focus: `force`.
- `movingConductor`: 지면에 수직인 평등자계(⊗ 점 격자), 레일 위 도체 막대, 속도 v 화살표, 유기전류 방향(플레밍 오른손), 슬라이더 v 0~20. 캡션 `e = Blv = …` (B=0.5, l=0.4 고정 표시). focus: `emf`,`field`.

**`TorqueSlip.tsx`** — `{ r2?: number (0.2); slip?: number (0.05) }` viewBox `0 0 360 240`. 가로축 슬립 1(왼쪽, 기동) → 0(오른쪽, 동기속도) — 아래 보조 라벨 "속도 →". 세로축 토크(최대토크 0.5 기준 정규화). 기준 곡선(r2=0.2, 옅은 선) + 현재 곡선(r2 슬라이더 0.05~1). 최대토크 점과 `sₘ = r₂/x` 라벨, 기동토크(s=1) 점, 운전점(slip 슬라이더 0~1). 캡션 `최대토크 슬립 0.60 · 최대토크 불변 · 기동토크 1.6배`. focus: `tmax`,`start`,`operating`,`shift`(기준→현재 최대토크 점 사이 화살표).

**`TransmissionLine.tsx`** — `{ mode?: 'pi'|'ferranti'|'fault' ('pi'); items?: { label: string; pz: number }[] ([{label:'발전기',pz:10},{label:'변압기',pz:5}]); baseMVA?: number (10); kv?: number (22.9) }` viewBox `0 0 360 220`.
- `pi`: 송전단 Vs — 직렬 임피던스 Z(R+jX 상자) — 수전단 Vr, 양끝 병렬 Y/2(콘덴서 기호). 라벨 `중거리 π형: Z 직렬, Y/2 양끝`. focus: `Z`,`Y`,`Vs`,`Vr`.
- `ferranti`: 왼쪽 무부하 선로 그림(충전전류 Ic 화살표), 오른쪽 작은 페이저: Vr(x축), Ic(+90° 진상), jXIc(Vr과 반대 방향) → Vs = Vr + jX·Ic 가 Vr보다 짧음. 슬라이더 "충전전류" 0~1. 캡션 `무부하·경부하: Vr > Vs → 분로리액터로 억제`. focus: `charging`,`Vs`,`Vr`.
- `fault`: 단선도: 발전기 원 → 상자들(items의 %Z) → F점(번개 기호). 각 상자에 `%Z = 10%`. 아래 계산 줄: `합성 %Z = 15% · Is = 100/15 × In · Ps = 100/15 × 10 MVA = 66.7 MVA`, `In = P/(√3V)`도 kv로 계산해 표시. focus: `pz`,`fault`.

**`Grounding.tsx`** — `{ system?: 'TN-S'|'TN-C'|'TN-C-S'|'TT'|'IT' ('TN-S'); showDepth?: boolean }` viewBox `0 0 360 230`. 버튼 5개로 계통 전환. 왼쪽 전원 변압기 2차 권선(Y), 가로 선 L1·L2·L3(갈·흑·회 KEC 색), N(청), PE(녹황 점선) 또는 PEN(청+녹황 이중선). 오른쪽 설비 상자(노출도전부 = 외함) 와 접속선.
- TN-S: 전원측 접지, N·PE 전 구간 분리, 외함→PE.
- TN-C: PEN 한 선, 외함→PEN.
- TN-C-S: 왼쪽 절반 PEN, 중간 분기점에서 N·PE로 분리.
- TT: 전원측 접지, PE선 없음, 외함은 별도 접지극(설비측 접지 기호).
- IT: 전원측 비접지(또는 임피던스 Z 기호), 외함은 설비측 접지극.
- 아래 캡션: 문자 뜻 `T: 대지에 직접 · I: 비접지/임피던스 · N: 전원 접지점에 접속 · S: 분리 · C: 겸용(PEN)`과 현재 계통 한 줄 설명.
- `showDepth`이면 접지극 옆에 `지하 0.75 m 이상` 치수선.
- focus: `N`,`PE`,`PEN`,`sourceEarth`,`localEarth`,`exposed`,`depth`.

**`Clearance.tsx`** — `{ mode?: 'overhead'|'special'|'underground' ('overhead'); kv?: number (345); mountain?: boolean }` viewBox `0 0 360 240`.
- `overhead`(저·고압): 지면 위 네 구간(도로 횡단 6 m / 철도·궤도 횡단 레일면 6.5 m / 횡단보도교 노면 3.5 m / 기타 5 m) 막대와 전선, 높이 치수 라벨. 캡션 `KEC 222.7·332.5`. focus: `road`,`rail`,`bridge`,`other`.
- `special`(특고압): 전압 슬라이더(22.9~765 kV) + 토글 산지 → `specialHvHeight` 결과를 전선 높이로 그림, 계산식 `6 + ⌈(345−160)/10⌉ × 0.12 = 8.28 m`. 캡션 `KEC 333.7`. focus: `height`.
- `underground`: 지표면 아래 단면: 직접매설식(중량물 압력 우려 1.0 m / 기타 0.6 m), 관로식(1.0 m, 압력 우려 없으면 0.6 m) 깊이 치수. 캡션 `KEC 334.1`. focus: `direct`,`duct`.

`src/visuals/registry.ts` — 11종 등록:
```ts
import type { ComponentType } from 'react';
import type { VisualType } from '../content/types';
import Phasor from './Phasor';
import Circuit from './Circuit';
import Waveform from './Waveform';
import StepResponse from './StepResponse';
import Bode from './Bode';
import ElectricField from './ElectricField';
import MagneticField from './MagneticField';
import TorqueSlip from './TorqueSlip';
import TransmissionLine from './TransmissionLine';
import Grounding from './Grounding';
import Clearance from './Clearance';

export const visualRegistry: Record<VisualType, ComponentType<any>> = {
  phasor: Phasor, circuit: Circuit, waveform: Waveform, stepResponse: StepResponse, bode: Bode,
  electricField: ElectricField, magneticField: MagneticField, torqueSlip: TorqueSlip,
  transmissionLine: TransmissionLine, grounding: Grounding, clearance: Clearance,
};
```

- [ ] **Step 6: 스모크 케이스·무결성 검사 추가 후 실행**

`smoke.test.tsx`의 `SMOKE_CASES`에 추가:
```ts
  ...['pointCharges', 'parallelPlate', 'image'].map((mode) => ({ type: 'electricField' as const, props: { mode } })),
  ...['wire', 'solenoid', 'parallelWires', 'movingConductor'].map((mode) => ({ type: 'magneticField' as const, props: { mode } })),
  { type: 'torqueSlip', props: { r2: 0.6 } },
  ...['pi', 'ferranti', 'fault'].map((mode) => ({ type: 'transmissionLine' as const, props: { mode } })),
  ...['TN-S', 'TN-C', 'TN-C-S', 'TT', 'IT'].map((system) => ({ type: 'grounding' as const, props: { system, showDepth: true } })),
  ...['overhead', 'special', 'underground'].map((mode) => ({ type: 'clearance' as const, props: { mode } })),
```

`src/content/__tests__/integrity.test.ts`에 추가:
```ts
import { visualRegistry } from '../../visuals/registry';
// describe 안:
it('도해 타입이 등록되어 있다', () => {
  const specs = [...allConcepts.map((c) => [c.id, c.visual] as const), ...allQuestions.map((q) => [q.id, q.visual] as const)];
  for (const [id, v] of specs) if (v) expect(visualRegistry[v.type], `${id}: ${v.type}`).toBeDefined();
});
```

Run: `npm test`
Expected: 전체 PASS

- [ ] **Step 7: 눈으로 확인**

`npm run dev` 후 임시로 `HomePage`에 `<Visual spec={{type:'electricField'}} />` 등을 넣어 375px·데스크톱 폭에서 겹침·잘림이 없는지 확인하고, 확인용 코드는 되돌린다.

- [ ] **Step 8: Commit**

```
git add -A
git commit -m "feat: 전계·자계·토크슬립·송전선·접지계통·이격거리 도해"
```
