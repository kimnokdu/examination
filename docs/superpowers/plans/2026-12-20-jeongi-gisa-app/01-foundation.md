# 01 · 기반 (Task 1~4)

공통 제약은 `00-overview.md`의 Global Constraints를 따른다.

### Task 1: 프로젝트 기반

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/icon.svg`, `src/main.tsx`, `src/App.tsx`, `src/theme.css`, `src/test/setup.ts`, `src/components/AppShell.tsx`, `src/components/TabBar.tsx`, `src/features/NotFound.tsx`, 임시 페이지 9개(`src/features/**/**Page.tsx` — 각 `<h1>` 한 줄, 이후 Task에서 교체)
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: `App` (라우트), `AppShell`(헤더 + `<Outlet/>` + `TabBar`), 경로 `/`, `/subjects`, `/subjects/:subjectId`, `/concepts/:conceptId`, `/quiz`, `/quiz/run`, `/mock`, `/review`, `/stats`, `*`.

- [ ] **Step 1: package.json 작성 후 의존성 설치**

```json
{
  "name": "jeongi-gisa-pilgi",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

Run:
```
npm i react react-dom react-router-dom katex zustand
npm i -D vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/katex vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```
Expected: 설치 성공, 피어 의존성 오류 없음.

- [ ] **Step 2: 설정 파일**

`tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "resolveJsonModule": true,
    "types": ["vite/client"]
  },
  "include": ["src", "vite.config.ts"]
}
```

`vite.config.ts`
```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
```

`index.html`
```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#1c7ed6" />
    <link rel="icon" href="./icon.svg" type="image/svg+xml" />
    <title>전기기사 필기 도해노트</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`public/icon.svg`
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1c7ed6"/><path d="M36 6 16 36h14l-4 22 22-32H34z" fill="#ffd43b"/></svg>
```

`src/test/setup.ts`
```ts
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
  localStorage.clear();
});
```

- [ ] **Step 3: 실패하는 테스트 작성**

`src/App.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

describe('App', () => {
  it('하단 탭 5개를 보여준다', () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    const nav = screen.getByRole('navigation', { name: '주 메뉴' });
    for (const label of ['홈', '과목', '문제', '오답노트', '통계']) {
      expect(nav).toHaveTextContent(label);
    }
  });

  it('없는 경로는 찾을 수 없음 화면', () => {
    render(<MemoryRouter initialEntries={['/nope']}><App /></MemoryRouter>);
    expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: 실행해서 실패 확인**

Run: `npm test -- src/App.test.tsx`
Expected: FAIL — `./App` 모듈 없음.

- [ ] **Step 5: 구현**

`src/App.tsx`
```tsx
import { Routes, Route } from 'react-router-dom';
import AppShell from './components/AppShell';
import HomePage from './features/home/HomePage';
import SubjectsPage from './features/subjects/SubjectsPage';
import SubjectDetailPage from './features/subjects/SubjectDetailPage';
import ConceptPage from './features/concept/ConceptPage';
import QuizSetupPage from './features/quiz/QuizSetupPage';
import QuizRunPage from './features/quiz/QuizRunPage';
import MockExamPage from './features/mock/MockExamPage';
import ReviewPage from './features/review/ReviewPage';
import StatsPage from './features/stats/StatsPage';
import NotFound from './features/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="subjects" element={<SubjectsPage />} />
        <Route path="subjects/:subjectId" element={<SubjectDetailPage />} />
        <Route path="concepts/:conceptId" element={<ConceptPage />} />
        <Route path="quiz" element={<QuizSetupPage />} />
        <Route path="quiz/run" element={<QuizRunPage />} />
        <Route path="mock" element={<MockExamPage />} />
        <Route path="review" element={<ReviewPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
```

`src/components/AppShell.tsx`
```tsx
import { Outlet } from 'react-router-dom';
import TabBar from './TabBar';

export default function AppShell() {
  return (
    <div className="app">
      <header className="app-header">
        <span className="app-title">⚡ 전기기사 필기 도해노트</span>
      </header>
      <main className="app-main"><Outlet /></main>
      <TabBar />
    </div>
  );
}
```

`src/components/TabBar.tsx` — `NavLink` 5개(`/` end, `/subjects`, `/quiz`, `/review`, `/stats`), 각 항목은 20px 인라인 SVG 아이콘 + 라벨. `<nav aria-label="주 메뉴" className="tabbar">`. 활성 탭은 `aria-current="page"`(NavLink 기본) + `.active` 색상.
```tsx
import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/', label: '홈', end: true, d: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z' },
  { to: '/subjects', label: '과목', end: false, d: 'M4 4h7v16H4zM13 4h7v16h-7z' },
  { to: '/quiz', label: '문제', end: false, d: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5' },
  { to: '/review', label: '오답노트', end: false, d: 'M12 3a9 9 0 1 0 9 9M12 7v5l3 3M17 3h4v4' },
  { to: '/stats', label: '통계', end: false, d: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
];

export default function TabBar() {
  return (
    <nav aria-label="주 메뉴" className="tabbar">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className="tab">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={t.d} /></svg>
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
```

`src/features/NotFound.tsx`
```tsx
import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <section className="page">
      <h1>페이지를 찾을 수 없어요</h1>
      <p><Link to="/subjects">과목 목록으로 가기</Link></p>
    </section>
  );
}
```

임시 페이지 9개 예시(`src/features/home/HomePage.tsx`):
```tsx
export default function HomePage() { return <section className="page"><h1>홈</h1></section>; }
```
(나머지: SubjectsPage '과목', SubjectDetailPage '과목 상세', ConceptPage '개념', QuizSetupPage '문제', QuizRunPage '문제 풀기', MockExamPage '모의고사', ReviewPage '오답노트', StatsPage '통계')

`src/main.tsx`
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'katex/dist/katex.min.css';
import './theme.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter><App /></HashRouter>
  </React.StrictMode>,
);
```

`src/theme.css` — 다음 변수와 레이아웃을 정의한다(라이트 기본, `@media (prefers-color-scheme: dark)`에서 덮어씀):
```css
:root {
  --bg: #f6f7f9; --surface: #ffffff; --surface-2: #eef1f5; --text: #1d2330; --muted: #5b6577;
  --line: #d9dee7; --accent: #1c7ed6; --ok: #2f9e44; --bad: #e03131; --warn: #f08c00;
  --em: #7048e8; --pw: #e8590c; --mc: #2f9e44; --cc: #1c7ed6; --kec: #c2255c;
  --radius: 14px; --tabbar-h: 60px;
  font-family: system-ui, -apple-system, 'Segoe UI', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif;
  color: var(--text); background: var(--bg);
}
@media (prefers-color-scheme: dark) {
  :root { --bg: #12151b; --surface: #1b2029; --surface-2: #252b36; --text: #e8ecf2; --muted: #9aa4b5; --line: #323a47; }
}
* { box-sizing: border-box; }
body { margin: 0; }
.app { min-height: 100dvh; padding-bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom)); }
.app-header { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 16px; background: var(--surface); border-bottom: 1px solid var(--line); }
.app-title { font-weight: 700; }
.app-main { max-width: 860px; margin: 0 auto; padding: 16px; }
.page h1 { font-size: 1.35rem; margin: 4px 0 12px; }
.card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 14px 16px; margin-bottom: 12px; }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface); color: var(--text); font: inherit; cursor: pointer; text-decoration: none; }
.btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.btn:disabled { opacity: .45; cursor: default; }
.tabbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 10; display: grid; grid-template-columns: repeat(5, 1fr); height: calc(var(--tabbar-h) + env(safe-area-inset-bottom)); padding-bottom: env(safe-area-inset-bottom); background: var(--surface); border-top: 1px solid var(--line); }
.tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: .72rem; color: var(--muted); text-decoration: none; }
.tab.active { color: var(--accent); font-weight: 600; }
.muted { color: var(--muted); }
```

- [ ] **Step 6: 테스트 통과 확인**

Run: `npm test -- src/App.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 7: 빌드 확인**

Run: `npm run build`
Expected: `dist/index.html`의 스크립트 경로가 `./assets/...`로 시작.

- [ ] **Step 8: Commit**

```
git add -A
git commit -m "feat: Vite+React 프로젝트 기반과 하단 탭 셸"
```
(`.gitignore`에 `node_modules`, `dist` 추가 후 커밋)

---

### Task 2: 콘텐츠 기반(타입·인덱스·수식 렌더·무결성)

**Files:**
- Create: `src/content/types.ts`, `src/content/subjects.ts`, `src/content/index.ts`, `src/content/em.ts`(시드), `src/content/pw.ts`, `src/content/mc.ts`, `src/content/cc.ts`, `src/content/kec.ts`(빈 배열), `src/components/richText.ts`, `src/components/Tex.tsx`, `src/components/RichText.tsx`
- Test: `src/components/richText.test.ts`, `src/content/__tests__/integrity.test.ts`

**Interfaces:**
- Produces:
  - 타입 `SubjectId`, `Subject`, `VisualType`, `VisualSpec`, `ConceptTable`, `Concept`, `SolutionStep`, `Question`
  - `subjects: Subject[]`, `SUBJECT_ORDER: SubjectId[]`, `getSubject(id: string): Subject | undefined`
  - `allConcepts: Concept[]`, `allQuestions: Question[]`, `getConcept(id)`, `getQuestion(id)`, `conceptsBySubject(s)`, `questionsBySubject(s)`, `questionsByConcept(conceptId)`, `unitsOfSubject(s): { unit: string; concepts: Concept[] }[]`, `questionsByUnit(s, unit)`, `unitOfQuestion(q): string`
  - `parseRich(src): RichSegment[]`, `extractMath(src): { tex: string; display: boolean }[]`
  - `renderTex(tex, display, throwOnError?)`, `<Tex tex display?>`, `<RichText text as?>`

- [ ] **Step 1: 타입과 과목 메타**

`src/content/types.ts`
```ts
export type SubjectId = 'em' | 'pw' | 'mc' | 'cc' | 'kec';

export interface Subject { id: SubjectId; name: string; short: string; colorVar: string }

export type VisualType =
  | 'phasor' | 'circuit' | 'waveform' | 'electricField' | 'magneticField'
  | 'stepResponse' | 'bode' | 'torqueSlip' | 'transmissionLine' | 'grounding' | 'clearance';

export interface VisualSpec { type: VisualType; props?: Record<string, unknown> }

export interface ConceptTable { title: string; headers: string[]; rows: string[][] }

export interface Concept {
  id: string;
  subject: SubjectId;
  unit: string;
  title: string;
  frequency: 1 | 2 | 3;
  summary: string[];
  formulas: { label: string; tex: string }[];
  visual?: VisualSpec;
  tables?: ConceptTable[];
  points: string[];
  traps: string[];
  ref?: string; // 근거 조항 (예: 'KEC 142.3.1')
}

export interface SolutionStep { text: string; highlight?: Record<string, unknown> }

export interface Question {
  id: string;
  subject: SubjectId;
  conceptIds: string[];
  stem: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  steps: SolutionStep[];
  tip?: string;
  visual?: VisualSpec;
  frequency: 1 | 2 | 3;
}
```

`src/content/subjects.ts`
```ts
import type { Subject, SubjectId } from './types';

export const subjects: Subject[] = [
  { id: 'em', name: '전기자기학', short: '자기학', colorVar: '--em' },
  { id: 'pw', name: '전력공학', short: '전력', colorVar: '--pw' },
  { id: 'mc', name: '전기기기', short: '기기', colorVar: '--mc' },
  { id: 'cc', name: '회로이론 및 제어공학', short: '회로·제어', colorVar: '--cc' },
  { id: 'kec', name: '전기설비기술기준', short: '기술기준', colorVar: '--kec' },
];
export const SUBJECT_ORDER: SubjectId[] = subjects.map((s) => s.id);
export function getSubject(id: string): Subject | undefined {
  return subjects.find((s) => s.id === id);
}
```

- [ ] **Step 2: richText 파서 테스트 작성**

`src/components/richText.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { parseRich, extractMath } from './richText';

describe('parseRich', () => {
  it('텍스트·인라인·블록 수식·굵게를 나눈다', () => {
    expect(parseRich('힘 $F=qE$ 이고 $$W=\\frac{1}{2}CV^2$$ **중요**')).toEqual([
      { kind: 'text', value: '힘 ' },
      { kind: 'math', value: 'F=qE', display: false },
      { kind: 'text', value: ' 이고 ' },
      { kind: 'math', value: 'W=\\frac{1}{2}CV^2', display: true },
      { kind: 'text', value: ' ' },
      { kind: 'bold', value: '중요' },
    ]);
  });
  it('수식이 없으면 텍스트 하나', () => {
    expect(parseRich('그냥 문장')).toEqual([{ kind: 'text', value: '그냥 문장' }]);
  });
  it('extractMath는 수식만 모은다', () => {
    expect(extractMath('a $x$ b $$y$$')).toEqual([
      { tex: 'x', display: false },
      { tex: 'y', display: true },
    ]);
  });
});
```

- [ ] **Step 3: 실패 확인**

Run: `npm test -- src/components/richText.test.ts`
Expected: FAIL — 모듈 없음.

- [ ] **Step 4: 파서·수식 컴포넌트 구현**

`src/components/richText.ts`
```ts
export type RichSegment =
  | { kind: 'text'; value: string }
  | { kind: 'math'; value: string; display: boolean }
  | { kind: 'bold'; value: string };

const RE = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\*\*([^*]+?)\*\*/g;

export function parseRich(src: string): RichSegment[] {
  const out: RichSegment[] = [];
  let last = 0;
  RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = RE.exec(src))) {
    if (m.index > last) out.push({ kind: 'text', value: src.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: 'math', value: m[1].trim(), display: true });
    else if (m[2] !== undefined) out.push({ kind: 'math', value: m[2].trim(), display: false });
    else out.push({ kind: 'bold', value: m[3] });
    last = RE.lastIndex;
  }
  if (last < src.length) out.push({ kind: 'text', value: src.slice(last) });
  return out;
}

export function extractMath(src: string): { tex: string; display: boolean }[] {
  return parseRich(src)
    .filter((s): s is Extract<RichSegment, { kind: 'math' }> => s.kind === 'math')
    .map((s) => ({ tex: s.value, display: s.display }));
}
```

`src/components/Tex.tsx`
```tsx
import katex from 'katex';
import { useMemo } from 'react';

export function renderTex(tex: string, display: boolean, throwOnError = false): string {
  return katex.renderToString(tex, { displayMode: display, throwOnError, strict: 'ignore' });
}

export function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = useMemo(() => renderTex(tex, display), [tex, display]);
  return <span className={display ? 'tex tex-block' : 'tex'} dangerouslySetInnerHTML={{ __html: html }} />;
}
```

`src/components/RichText.tsx`
```tsx
import { Fragment, useMemo, type ElementType } from 'react';
import { parseRich } from './richText';
import { Tex } from './Tex';

export function RichText({ text, as: Tag = 'span' }: { text: string; as?: ElementType }) {
  const segs = useMemo(() => parseRich(text), [text]);
  return (
    <Tag className="rich">
      {segs.map((s, i) =>
        s.kind === 'text' ? <Fragment key={i}>{s.value}</Fragment>
        : s.kind === 'bold' ? <strong key={i}>{s.value}</strong>
        : <Tex key={i} tex={s.value} display={s.display} />,
      )}
    </Tag>
  );
}
```

- [ ] **Step 5: 파서 테스트 통과 확인**

Run: `npm test -- src/components/richText.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 6: 콘텐츠 인덱스와 시드 작성**

`src/content/index.ts`
```ts
import type { Concept, Question, SubjectId } from './types';
import * as em from './em';
import * as pw from './pw';
import * as mc from './mc';
import * as cc from './cc';
import * as kec from './kec';

export { subjects, SUBJECT_ORDER, getSubject } from './subjects';

export const allConcepts: Concept[] = [...em.concepts, ...pw.concepts, ...mc.concepts, ...cc.concepts, ...kec.concepts];
export const allQuestions: Question[] = [...em.questions, ...pw.questions, ...mc.questions, ...cc.questions, ...kec.questions];

const conceptMap = new Map(allConcepts.map((c) => [c.id, c]));
const questionMap = new Map(allQuestions.map((q) => [q.id, q]));

export const getConcept = (id: string) => conceptMap.get(id);
export const getQuestion = (id: string) => questionMap.get(id);
export const conceptsBySubject = (s: SubjectId) => allConcepts.filter((c) => c.subject === s);
export const questionsBySubject = (s: SubjectId) => allQuestions.filter((q) => q.subject === s);
export const questionsByConcept = (conceptId: string) => allQuestions.filter((q) => q.conceptIds.includes(conceptId));
export const unitOfQuestion = (q: Question) => conceptMap.get(q.conceptIds[0])?.unit ?? '';

export function unitsOfSubject(s: SubjectId): { unit: string; concepts: Concept[] }[] {
  const out: { unit: string; concepts: Concept[] }[] = [];
  for (const c of conceptsBySubject(s)) {
    const g = out.find((u) => u.unit === c.unit);
    if (g) g.concepts.push(c); else out.push({ unit: c.unit, concepts: [c] });
  }
  return out;
}

export const questionsByUnit = (s: SubjectId, unit: string) =>
  questionsBySubject(s).filter((q) => unitOfQuestion(q) === unit);
```

`src/content/pw.ts`, `mc.ts`, `cc.ts`, `kec.ts` (Task 12~15에서 채움):
```ts
import type { Concept, Question } from './types';
export const concepts: Concept[] = [];
export const questions: Question[] = [];
```

`src/content/em.ts` — 시드: 개념 `em-gauss`와 문항 `em-q01`~`em-q03`을 `04-content.md` Task 11 표의 내용 그대로 작성(Task 11에서 나머지 추가). 형식 예:
```ts
import type { Concept, Question } from './types';

export const concepts: Concept[] = [
  {
    id: 'em-gauss',
    subject: 'em',
    unit: '정전계',
    title: '쿨롱·가우스 법칙과 전계',
    frequency: 3,
    summary: [
      '두 점전하 사이 힘은 전하량의 곱에 비례하고 거리의 제곱에 반비례한다: $F=\\dfrac{Q_1Q_2}{4\\pi\\varepsilon_0 r^2}$',
      '가우스 법칙: 폐곡면을 지나는 전속은 내부 전하와 같다 $\\oint \\mathbf D\\cdot d\\mathbf S = Q$',
      '도체 내부 전계는 0, 전하는 표면에만 분포하고 내부 전위는 표면 전위와 같다.',
    ],
    formulas: [
      { label: '쿨롱 힘', tex: 'F = 9\\times10^9\\,\\dfrac{Q_1Q_2}{r^2}\\ [\\text{N}]' },
      { label: '점전하 전계', tex: 'E = \\dfrac{Q}{4\\pi\\varepsilon_0 r^2}' },
      { label: '무한 선전하', tex: 'E = \\dfrac{\\lambda}{2\\pi\\varepsilon_0 r}' },
      { label: '무한 평면', tex: 'E = \\dfrac{\\sigma}{2\\varepsilon_0}' },
      { label: '도체 표면', tex: 'E = \\dfrac{\\sigma}{\\varepsilon_0}' },
    ],
    visual: { type: 'electricField', props: { mode: 'pointCharges' } },
    points: ['$\\dfrac{1}{4\\pi\\varepsilon_0}=9\\times10^9$ 를 외워 두면 계산이 빨라진다.', '선전하는 $1/r$, 점전하는 $1/r^2$ 로 감소.'],
    traps: ['무한 평면 $\\sigma/2\\varepsilon_0$ 와 도체 표면 $\\sigma/\\varepsilon_0$ 를 혼동하기 쉽다.'],
  },
];

export const questions: Question[] = [
  {
    id: 'em-q01', subject: 'em', conceptIds: ['em-gauss'], frequency: 3,
    stem: '진공 중에 $Q_1=2\\times10^{-6}$ C, $Q_2=8\\times10^{-6}$ C 의 점전하가 3 m 떨어져 있다. 두 전하 사이에 작용하는 힘은?',
    choices: ['0.016 N', '0.048 N', '0.16 N', '0.0053 N'], answer: 0,
    steps: [
      { text: '쿨롱 법칙 $F=9\\times10^9\\dfrac{Q_1Q_2}{r^2}$ 를 쓴다.', highlight: { focus: ['force'] } },
      { text: '$F=9\\times10^9\\times\\dfrac{2\\times10^{-6}\\times8\\times10^{-6}}{3^2}=0.016$ N' },
    ],
    tip: '$9\\times10^9$ 와 분모 $r^2=9$ 가 약분된다 → $16\\times10^{-12}\\times10^9$.',
  },
  // em-q02, em-q03: 04-content.md Task 11 표대로
];
```

- [ ] **Step 7: 무결성 테스트 작성**

`src/content/__tests__/integrity.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { allConcepts, allQuestions, getConcept, questionsByConcept, subjects } from '../index';
import { extractMath } from '../../components/richText';
import { renderTex } from '../../components/Tex';
import type { Concept, Question } from '../types';

function texOfConcept(c: Concept) {
  const inline = [...c.summary, ...c.points, ...c.traps, ...(c.tables ?? []).flatMap((t) => [...t.headers, ...t.rows.flat()])]
    .flatMap(extractMath);
  return [...inline, ...c.formulas.map((f) => ({ tex: f.tex, display: true }))];
}
function texOfQuestion(q: Question) {
  return [q.stem, ...q.choices, ...q.steps.map((s) => s.text), q.tip ?? ''].flatMap(extractMath);
}

describe('콘텐츠 무결성', () => {
  it('ID가 고유하다', () => {
    const ids = [...allConcepts.map((c) => c.id), ...allQuestions.map((q) => q.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('과목 ID가 유효하다', () => {
    const valid = new Set(subjects.map((s) => s.id));
    for (const x of [...allConcepts, ...allQuestions]) expect(valid.has(x.subject), x.id).toBe(true);
  });

  it('문항: 보기 4개 서로 다름, 정답 범위, 단계 1개 이상, 연결 개념 존재·같은 과목', () => {
    for (const q of allQuestions) {
      expect(new Set(q.choices).size, q.id).toBe(4);
      expect([0, 1, 2, 3], q.id).toContain(q.answer);
      expect(q.steps.length, q.id).toBeGreaterThan(0);
      expect(q.conceptIds.length, q.id).toBeGreaterThan(0);
      for (const cid of q.conceptIds) {
        const c = getConcept(cid);
        expect(c, `${q.id} → ${cid}`).toBeDefined();
        expect(c!.subject, q.id).toBe(q.subject);
      }
    }
  });

  it('개념마다 문제가 1개 이상', () => {
    for (const c of allConcepts) expect(questionsByConcept(c.id).length, c.id).toBeGreaterThan(0);
  });

  it('개념: 요약 2~6줄, 표의 각 행은 헤더 수와 같은 칸', () => {
    for (const c of allConcepts) {
      expect(c.summary.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.summary.length, c.id).toBeLessThanOrEqual(6);
      for (const t of c.tables ?? []) for (const r of t.rows) expect(r.length, `${c.id}/${t.title}`).toBe(t.headers.length);
    }
  });

  it('모든 수식이 KaTeX로 렌더된다', () => {
    const failures: string[] = [];
    const check = (owner: string, list: { tex: string; display: boolean }[]) => {
      for (const { tex, display } of list) {
        try { renderTex(tex, display, true); } catch (e) { failures.push(`${owner}: ${tex} → ${(e as Error).message}`); }
      }
    };
    allConcepts.forEach((c) => check(c.id, texOfConcept(c)));
    allQuestions.forEach((q) => check(q.id, texOfQuestion(q)));
    expect(failures).toEqual([]);
  });
});
```

- [ ] **Step 8: 테스트 실행**

Run: `npm test`
Expected: PASS (App 2 + richText 3 + integrity 6)

- [ ] **Step 9: Commit**

```
git add -A
git commit -m "feat: 콘텐츠 타입·인덱스·수식 렌더와 무결성 테스트"
```

---

### Task 3: 학습 로직(순수 함수)

**Files:**
- Create: `src/lib/progress.ts`, `src/lib/shuffle.ts`, `src/lib/spacedRepetition.ts`, `src/lib/mockExam.ts`, `src/lib/stats.ts`, `src/lib/merge.ts`
- Test: `src/lib/__tests__/shuffle.test.ts`, `spacedRepetition.test.ts`, `mockExam.test.ts`, `stats.test.ts`, `merge.test.ts`, `src/lib/__tests__/fixtures.ts`

**Interfaces:**
- Consumes: `Question`, `Concept`, `SubjectId` (Task 2), `SUBJECT_ORDER`
- Produces:
  - `DAY = 86_400_000`, `MOCK_HISTORY_LIMIT = 20`
  - `ReviewState { stage: 0|1; dueAt: number }`, `QuestionRecord`, `MockSubjectResult`, `MockResult`, `Progress`
  - `emptyProgress(now?)`, `parseProgress(raw): Progress|null`, `isProgressEmpty(p): boolean`
  - `Rng`, `mulberry32(seed): Rng`, `shuffle<T>(items, rng?): T[]`
  - `applyAnswer(prev, correct, now): QuestionRecord`, `isDue(rec, now)`, `dueQuestionIds(records, now)`, `wrongQuestionIds(records)`, `bookmarkedQuestionIds(records)`
  - `buildMockExam(questions, perSubject, rng): Question[]`, `scoreMock(questions, answers, meta): MockResult`, `timeLimitSec(count)`, `failedSubjects(r)`
  - `Accuracy`, `UnitAccuracy`, `accuracyFor(ids, records)`, `subjectAccuracy(subject, questions, records)`, `unitAccuracies(concepts, questions, records)`, `weakUnits(concepts, questions, records, limit?)`, `progressRatio(questions, records)`
  - `mergeProgress(a, b)`, `stableStringify(v)`, `sameProgress(a, b)`

- [ ] **Step 1: 테스트 픽스처와 실패하는 테스트 작성**

`src/lib/__tests__/fixtures.ts`
```ts
import type { Concept, Question, SubjectId } from '../../content/types';

export function mkQ(id: string, subject: SubjectId, answer: 0 | 1 | 2 | 3 = 0, conceptId = `${subject}-c1`): Question {
  return { id, subject, conceptIds: [conceptId], stem: id, choices: ['a', 'b', 'c', 'd'], answer, steps: [{ text: 's' }], frequency: 1 };
}
export function mkC(id: string, subject: SubjectId, unit: string): Concept {
  return { id, subject, unit, title: id, frequency: 1, summary: ['a', 'b'], formulas: [], points: [], traps: [] };
}
export function bank(perSubject: number): Question[] {
  return (['em', 'pw', 'mc', 'cc', 'kec'] as SubjectId[]).flatMap((s) =>
    Array.from({ length: perSubject }, (_, i) => mkQ(`${s}-q${i}`, s, 0)),
  );
}
```

`src/lib/__tests__/shuffle.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { mulberry32, shuffle } from '../shuffle';

describe('shuffle', () => {
  it('같은 시드면 같은 순서', () => {
    expect(shuffle([1, 2, 3, 4, 5, 6], mulberry32(7))).toEqual(shuffle([1, 2, 3, 4, 5, 6], mulberry32(7)));
  });
  it('원소는 그대로, 원본은 변경 없음', () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle(src, mulberry32(1));
    expect([...out].sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5]);
  });
  it('난수 범위 0 이상 1 미만', () => {
    const r = mulberry32(42);
    for (let i = 0; i < 1000; i++) { const v = r(); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
  });
});
```

`src/lib/__tests__/spacedRepetition.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { DAY } from '../progress';
import { applyAnswer, isDue, dueQuestionIds, wrongQuestionIds, bookmarkedQuestionIds } from '../spacedRepetition';

const T = 1_000_000_000_000;

describe('applyAnswer', () => {
  it('처음 틀리면 1일 뒤 복습(stage 0)', () => {
    const r = applyAnswer(undefined, false, T);
    expect(r).toMatchObject({ attempts: 1, correct: 0, lastResult: 'wrong', lastAt: T, review: { stage: 0, dueAt: T + DAY } });
  });
  it('오답노트에 없는 문제를 맞히면 review 없음', () => {
    expect(applyAnswer(undefined, true, T).review).toBeUndefined();
  });
  it('stage 0 정답 → stage 1, 3일 뒤', () => {
    const r = applyAnswer({ attempts: 1, correct: 0, lastResult: 'wrong', lastAt: T, review: { stage: 0, dueAt: T + DAY } }, true, T + DAY);
    expect(r.review).toEqual({ stage: 1, dueAt: T + DAY + 3 * DAY });
    expect(r.correct).toBe(1);
  });
  it('stage 1 정답 → 졸업', () => {
    const r = applyAnswer({ attempts: 2, correct: 1, lastResult: 'correct', lastAt: T, review: { stage: 1, dueAt: T } }, true, T);
    expect(r.review).toBeUndefined();
  });
  it('stage 1 오답 → stage 0, 1일 뒤', () => {
    const r = applyAnswer({ attempts: 2, correct: 1, lastResult: 'correct', lastAt: T, review: { stage: 1, dueAt: T } }, false, T + 5);
    expect(r.review).toEqual({ stage: 0, dueAt: T + 5 + DAY });
  });
  it('북마크는 유지, 원본은 변경 없음', () => {
    const prev = { attempts: 1, correct: 1, lastResult: 'correct' as const, lastAt: T, bookmarked: true, bookmarkAt: T };
    const r = applyAnswer(prev, false, T + 1);
    expect(r.bookmarked).toBe(true);
    expect(prev.attempts).toBe(1);
  });
});

describe('목록', () => {
  const records = {
    a: { attempts: 1, correct: 0, lastResult: 'wrong' as const, lastAt: T, review: { stage: 0 as const, dueAt: T + 10 } },
    b: { attempts: 1, correct: 0, lastResult: 'wrong' as const, lastAt: T, review: { stage: 0 as const, dueAt: T + 5 } },
    c: { attempts: 1, correct: 0, lastResult: 'wrong' as const, lastAt: T, review: { stage: 1 as const, dueAt: T + DAY * 3 } },
    d: { attempts: 1, correct: 1, lastResult: 'correct' as const, lastAt: T, bookmarked: true, bookmarkAt: T + 1 },
    e: { attempts: 0, correct: 0, lastResult: 'wrong' as const, lastAt: 0, bookmarked: true, bookmarkAt: T + 2 },
  };
  it('isDue', () => {
    expect(isDue(records.a, T + 10)).toBe(true);
    expect(isDue(records.a, T + 9)).toBe(false);
    expect(isDue(records.d, T + 999)).toBe(false);
    expect(isDue(undefined, T)).toBe(false);
  });
  it('기한 지난 것만 기한 순', () => expect(dueQuestionIds(records, T + 10)).toEqual(['b', 'a']));
  it('오답 전체 기한 순', () => expect(wrongQuestionIds(records)).toEqual(['b', 'a', 'c']));
  it('북마크 최신순', () => expect(bookmarkedQuestionIds(records)).toEqual(['e', 'd']));
});
```

`src/lib/__tests__/mockExam.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { buildMockExam, scoreMock, timeLimitSec, failedSubjects } from '../mockExam';
import { mulberry32 } from '../shuffle';
import { bank, mkQ } from './fixtures';

const meta = { id: 'm1', at: 1, durationSec: 60 };
const answerAll = (qs: ReturnType<typeof bank>, wrongIds: string[] = []) =>
  Object.fromEntries(qs.map((q) => [q.id, wrongIds.includes(q.id) ? 1 : 0]));

describe('buildMockExam', () => {
  it('과목 순서대로 과목당 N문항', () => {
    const qs = buildMockExam(bank(8), 5, mulberry32(3));
    expect(qs).toHaveLength(25);
    expect(qs.map((q) => q.subject)).toEqual(['em', 'em', 'em', 'em', 'em', 'pw', 'pw', 'pw', 'pw', 'pw', 'mc', 'mc', 'mc', 'mc', 'mc', 'cc', 'cc', 'cc', 'cc', 'cc', 'kec', 'kec', 'kec', 'kec', 'kec']);
  });
  it('문항이 부족하면 있는 만큼', () => {
    expect(buildMockExam([mkQ('x', 'em'), mkQ('y', 'pw')], 5, mulberry32(1))).toHaveLength(2);
  });
  it('같은 시드면 같은 출제', () => {
    expect(buildMockExam(bank(8), 5, mulberry32(9)).map((q) => q.id)).toEqual(buildMockExam(bank(8), 5, mulberry32(9)).map((q) => q.id));
  });
});

describe('scoreMock', () => {
  const qs = bank(5);
  it('모두 맞히면 합격, 평균 100', () => {
    const r = scoreMock(qs, answerAll(qs), meta);
    expect(r.passed).toBe(true);
    expect(r.average).toBe(100);
    expect(r.perSubject).toHaveLength(5);
  });
  it('한 과목 20점이면 평균이 높아도 불합격(과락)', () => {
    const r = scoreMock(qs, answerAll(qs, ['em-q0', 'em-q1', 'em-q2', 'em-q3']), meta);
    expect(r.perSubject[0].score).toBe(20);
    expect(r.average).toBe(84);
    expect(r.passed).toBe(false);
    expect(failedSubjects(r)).toEqual(['em']);
  });
  it('40점은 과락 아님, 평균 60 경계는 합격', () => {
    // em 40, pw 40, mc 80, cc 80, kec 60 → 평균 60
    const wrong = ['em-q0', 'em-q1', 'em-q2', 'pw-q0', 'pw-q1', 'pw-q2', 'mc-q0', 'cc-q0', 'kec-q0', 'kec-q1'];
    const r = scoreMock(qs, answerAll(qs, wrong), meta);
    expect(r.average).toBe(60);
    expect(failedSubjects(r)).toEqual([]);
    expect(r.passed).toBe(true);
  });
  it('안 푼 문제는 오답', () => {
    const r = scoreMock(qs, {}, meta);
    expect(r.average).toBe(0);
    expect(r.passed).toBe(false);
  });
  it('제한시간 = 문항 × 90초', () => {
    expect(timeLimitSec(25)).toBe(2250);
    expect(timeLimitSec(50)).toBe(4500);
  });
});
```

`src/lib/__tests__/stats.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { accuracyFor, subjectAccuracy, unitAccuracies, weakUnits, progressRatio } from '../stats';
import type { QuestionRecord } from '../progress';
import { mkC, mkQ } from './fixtures';

const rec = (lastResult: 'correct' | 'wrong', attempts = 1): QuestionRecord => ({ attempts, correct: lastResult === 'correct' ? 1 : 0, lastResult, lastAt: 1 });
const concepts = [mkC('em-a', 'em', '정전계'), mkC('em-b', 'em', '정자계'), mkC('pw-a', 'pw', '송전')];
const questions = [
  mkQ('q1', 'em', 0, 'em-a'), mkQ('q2', 'em', 0, 'em-a'), mkQ('q3', 'em', 0, 'em-b'),
  mkQ('q4', 'em', 0, 'em-b'), mkQ('q5', 'pw', 0, 'pw-a'), mkQ('q6', 'pw', 0, 'pw-a'),
];

describe('stats', () => {
  it('기록 없음 → rate null', () => {
    expect(accuracyFor(['q1'], {})).toEqual({ attempted: 0, correct: 0, rate: null });
  });
  it('마지막 결과 기준, attempts 0(북마크만)은 제외', () => {
    const r = accuracyFor(['q1', 'q2', 'q3'], { q1: rec('correct'), q2: rec('wrong'), q3: { ...rec('wrong', 0), bookmarked: true } });
    expect(r).toEqual({ attempted: 2, correct: 1, rate: 0.5 });
  });
  it('과목 정답률', () => {
    expect(subjectAccuracy('pw', questions, { q5: rec('correct'), q1: rec('wrong') }).rate).toBe(1);
  });
  it('단원 정답률은 개념 순서대로', () => {
    const u = unitAccuracies(concepts, questions, { q1: rec('correct') });
    expect(u.map((x) => x.unit)).toEqual(['정전계', '정자계', '송전']);
    expect(u[0]).toMatchObject({ subject: 'em', total: 2, acc: { attempted: 1, correct: 1, rate: 1 } });
  });
  it('취약 단원: 2문항 이상 푼 단원 중 낮은 순', () => {
    const records = { q1: rec('correct'), q2: rec('correct'), q3: rec('wrong'), q4: rec('correct'), q5: rec('wrong'), q6: rec('wrong') };
    expect(weakUnits(concepts, questions, records).map((x) => x.unit)).toEqual(['송전', '정자계', '정전계']);
    expect(weakUnits(concepts, questions, { q1: rec('wrong') })).toEqual([]);
  });
  it('진도', () => {
    expect(progressRatio(questions, { q1: rec('wrong'), q2: rec('correct'), zz: rec('wrong') })).toBeCloseTo(2 / 6);
    expect(progressRatio([], {})).toBe(0);
  });
});
```

`src/lib/__tests__/merge.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { mergeProgress, sameProgress, stableStringify } from '../merge';
import { emptyProgress, parseProgress, isProgressEmpty, type MockResult, type Progress } from '../progress';

const mock = (id: string, at: number): MockResult => ({ id, at, perSubject: [], average: 0, passed: false, durationSec: 0 });
const P = (over: Partial<Progress>): Progress => ({ ...emptyProgress(), ...over });

describe('mergeProgress', () => {
  it('문항 기록은 lastAt 최신 쪽', () => {
    const a = P({ records: { q: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 10 } } });
    const b = P({ records: { q: { attempts: 3, correct: 2, lastResult: 'correct', lastAt: 20 } } });
    expect(mergeProgress(a, b).records.q.attempts).toBe(3);
    expect(mergeProgress(b, a).records.q.attempts).toBe(3);
  });
  it('북마크는 bookmarkAt 최신 쪽을 따로 따른다', () => {
    const a = P({ records: { q: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 10, bookmarked: true, bookmarkAt: 30 } } });
    const b = P({ records: { q: { attempts: 3, correct: 2, lastResult: 'correct', lastAt: 20, bookmarked: false, bookmarkAt: 5 } } });
    const m = mergeProgress(a, b).records.q;
    expect(m.attempts).toBe(3);
    expect(m.bookmarked).toBe(true);
  });
  it('한쪽에만 있는 기록은 그대로', () => {
    const m = mergeProgress(P({ records: { x: { attempts: 1, correct: 1, lastResult: 'correct', lastAt: 1 } } }), P({}));
    expect(Object.keys(m.records)).toEqual(['x']);
  });
  it('모의고사는 id 합집합, 최신 20개', () => {
    const a = P({ mockHistory: Array.from({ length: 15 }, (_, i) => mock(`a${i}`, i)) });
    const b = P({ mockHistory: [mock('a3', 3), ...Array.from({ length: 10 }, (_, i) => mock(`b${i}`, 100 + i))] });
    const m = mergeProgress(a, b);
    expect(m.mockHistory).toHaveLength(20);
    expect(m.mockHistory[0].id).toBe('b9');
    expect(new Set(m.mockHistory.map((x) => x.id)).size).toBe(20);
  });
  it('시험일·마지막 개념은 변경 시각 최신 쪽, 삭제도 반영', () => {
    const a = P({ examDate: '2027-03-01', examDateAt: 10, lastConceptId: 'c1', lastConceptAt: 50 });
    const b = P({ examDate: undefined, examDateAt: 20, lastConceptId: 'c2', lastConceptAt: 40 });
    const m = mergeProgress(a, b);
    expect(m.examDate).toBeUndefined();
    expect(m.examDateAt).toBe(20);
    expect(m.lastConceptId).toBe('c1');
  });
});

describe('비교·검증', () => {
  it('stableStringify는 키 순서와 undefined를 무시', () => {
    expect(stableStringify({ b: 1, a: { d: undefined, c: 2 } })).toBe(stableStringify({ a: { c: 2 }, b: 1 }));
  });
  it('sameProgress는 updatedAt을 무시', () => {
    expect(sameProgress(P({ updatedAt: 1 }), P({ updatedAt: 99 }))).toBe(true);
  });
  it('parseProgress는 잘못된 데이터를 거절', () => {
    expect(parseProgress(null)).toBeNull();
    expect(parseProgress({ version: 2, records: {}, mockHistory: [] })).toBeNull();
    expect(parseProgress({ version: 1, records: [], mockHistory: [] })).toBeNull();
    expect(parseProgress({ version: 1, records: { q: { attempts: 'x' } }, mockHistory: [] })).toBeNull();
    expect(parseProgress({ version: 1, records: {}, mockHistory: [] })).toEqual(emptyProgress());
  });
  it('isProgressEmpty', () => {
    expect(isProgressEmpty(emptyProgress())).toBe(true);
    expect(isProgressEmpty(P({ examDate: '2027-01-01', examDateAt: 1 }))).toBe(false);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- src/lib`
Expected: FAIL — 모듈 없음.

- [ ] **Step 3: 구현**

`src/lib/progress.ts`
```ts
import type { SubjectId } from '../content/types';

export const DAY = 86_400_000;
export const MOCK_HISTORY_LIMIT = 20;

export interface ReviewState { stage: 0 | 1; dueAt: number }
export interface QuestionRecord {
  attempts: number;
  correct: number;
  lastResult: 'correct' | 'wrong';
  lastAt: number;
  review?: ReviewState;
  bookmarked?: boolean;
  bookmarkAt?: number;
}
export interface MockSubjectResult { subject: SubjectId; correct: number; total: number; score: number }
export interface MockResult { id: string; at: number; perSubject: MockSubjectResult[]; average: number; passed: boolean; durationSec: number }
export interface Progress {
  version: 1;
  records: Record<string, QuestionRecord>;
  mockHistory: MockResult[];
  examDate?: string;
  examDateAt?: number;
  lastConceptId?: string;
  lastConceptAt?: number;
  updatedAt: number;
}

export function emptyProgress(now = 0): Progress {
  return { version: 1, records: {}, mockHistory: [], updatedAt: now };
}

export function parseProgress(raw: unknown): Progress | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Partial<Progress>;
  if (p.version !== 1) return null;
  if (!p.records || typeof p.records !== 'object' || Array.isArray(p.records)) return null;
  if (!Array.isArray(p.mockHistory)) return null;
  for (const r of Object.values(p.records)) {
    if (!r || typeof r !== 'object') return null;
    if (typeof r.attempts !== 'number' || typeof r.lastAt !== 'number') return null;
  }
  return { ...(p as Progress), updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : 0 };
}

export function isProgressEmpty(p: Progress): boolean {
  return Object.keys(p.records).length === 0 && p.mockHistory.length === 0 && !p.examDate && !p.lastConceptId;
}
```

`src/lib/shuffle.ts`
```ts
export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
```

`src/lib/spacedRepetition.ts`
```ts
import { DAY, type QuestionRecord } from './progress';

export function applyAnswer(prev: QuestionRecord | undefined, correct: boolean, now: number): QuestionRecord {
  const next: QuestionRecord = prev ? { ...prev } : { attempts: 0, correct: 0, lastResult: 'wrong', lastAt: now };
  next.attempts += 1;
  if (correct) next.correct += 1;
  next.lastResult = correct ? 'correct' : 'wrong';
  next.lastAt = now;
  if (!correct) {
    next.review = { stage: 0, dueAt: now + DAY };
  } else if (prev?.review) {
    if (prev.review.stage === 0) next.review = { stage: 1, dueAt: now + 3 * DAY };
    else delete next.review;
  }
  return next;
}

export function isDue(rec: QuestionRecord | undefined, now: number): boolean {
  return !!rec?.review && rec.review.dueAt <= now;
}

type Records = Record<string, QuestionRecord>;

export function wrongQuestionIds(records: Records): string[] {
  return Object.entries(records)
    .filter(([, r]) => r.review)
    .sort((a, b) => a[1].review!.dueAt - b[1].review!.dueAt)
    .map(([id]) => id);
}

export function dueQuestionIds(records: Records, now: number): string[] {
  return wrongQuestionIds(records).filter((id) => isDue(records[id], now));
}

export function bookmarkedQuestionIds(records: Records): string[] {
  return Object.entries(records)
    .filter(([, r]) => r.bookmarked)
    .sort((a, b) => (b[1].bookmarkAt ?? 0) - (a[1].bookmarkAt ?? 0))
    .map(([id]) => id);
}
```

`src/lib/mockExam.ts`
```ts
import type { Question, SubjectId } from '../content/types';
import { SUBJECT_ORDER } from '../content/subjects';
import type { MockResult, MockSubjectResult } from './progress';
import { shuffle, type Rng } from './shuffle';

const round1 = (x: number) => Math.round(x * 10) / 10;

export function buildMockExam(questions: readonly Question[], perSubject: number, rng: Rng): Question[] {
  return SUBJECT_ORDER.flatMap((s) => shuffle(questions.filter((q) => q.subject === s), rng).slice(0, perSubject));
}

export function timeLimitSec(count: number): number {
  return Math.round(count * 90);
}

export function scoreMock(
  questions: readonly Question[],
  answers: Record<string, number | undefined>,
  meta: { id: string; at: number; durationSec: number },
): MockResult {
  const perSubject: MockSubjectResult[] = SUBJECT_ORDER.map((subject) => {
    const qs = questions.filter((q) => q.subject === subject);
    const correct = qs.filter((q) => answers[q.id] === q.answer).length;
    return { subject, correct, total: qs.length, score: qs.length ? round1((correct / qs.length) * 100) : 0 };
  }).filter((r) => r.total > 0);
  const average = perSubject.length ? round1(perSubject.reduce((s, r) => s + r.score, 0) / perSubject.length) : 0;
  const passed = perSubject.length > 0 && perSubject.every((r) => r.score >= 40) && average >= 60;
  return { ...meta, perSubject, average, passed };
}

export function failedSubjects(r: MockResult): SubjectId[] {
  return r.perSubject.filter((s) => s.score < 40).map((s) => s.subject);
}
```

`src/lib/stats.ts`
```ts
import type { Concept, Question, SubjectId } from '../content/types';
import type { QuestionRecord } from './progress';

type Records = Record<string, QuestionRecord>;
export interface Accuracy { attempted: number; correct: number; rate: number | null }
export interface UnitAccuracy { subject: SubjectId; unit: string; total: number; acc: Accuracy }

export function accuracyFor(questionIds: readonly string[], records: Records): Accuracy {
  let attempted = 0;
  let correct = 0;
  for (const id of questionIds) {
    const r = records[id];
    if (!r || r.attempts === 0) continue;
    attempted++;
    if (r.lastResult === 'correct') correct++;
  }
  return { attempted, correct, rate: attempted ? correct / attempted : null };
}

export function subjectAccuracy(subject: SubjectId, questions: readonly Question[], records: Records): Accuracy {
  return accuracyFor(questions.filter((q) => q.subject === subject).map((q) => q.id), records);
}

export function unitAccuracies(concepts: readonly Concept[], questions: readonly Question[], records: Records): UnitAccuracy[] {
  const unitOf = new Map(concepts.map((c) => [c.id, c]));
  const out: UnitAccuracy[] = [];
  for (const c of concepts) {
    if (out.some((u) => u.subject === c.subject && u.unit === c.unit)) continue;
    const ids = questions
      .filter((q) => { const first = unitOf.get(q.conceptIds[0]); return first?.subject === c.subject && first.unit === c.unit; })
      .map((q) => q.id);
    out.push({ subject: c.subject, unit: c.unit, total: ids.length, acc: accuracyFor(ids, records) });
  }
  return out;
}

export function weakUnits(concepts: readonly Concept[], questions: readonly Question[], records: Records, limit = 3): UnitAccuracy[] {
  return unitAccuracies(concepts, questions, records)
    .filter((u) => u.acc.attempted >= 2)
    .sort((a, b) => a.acc.rate! - b.acc.rate! || b.acc.attempted - a.acc.attempted)
    .slice(0, limit);
}

export function progressRatio(questions: readonly Question[], records: Records): number {
  if (questions.length === 0) return 0;
  return accuracyFor(questions.map((q) => q.id), records).attempted / questions.length;
}
```

`src/lib/merge.ts`
```ts
import { MOCK_HISTORY_LIMIT, type MockResult, type Progress, type QuestionRecord } from './progress';

function mergeRecord(a: QuestionRecord, b: QuestionRecord): QuestionRecord {
  const base = b.lastAt > a.lastAt ? b : a;
  const bm = (b.bookmarkAt ?? 0) > (a.bookmarkAt ?? 0) ? b : a;
  const out: QuestionRecord = { ...base };
  delete out.bookmarked;
  delete out.bookmarkAt;
  if (bm.bookmarked !== undefined) out.bookmarked = bm.bookmarked;
  if (bm.bookmarkAt !== undefined) out.bookmarkAt = bm.bookmarkAt;
  return out;
}

export function mergeProgress(a: Progress, b: Progress): Progress {
  const records: Record<string, QuestionRecord> = { ...a.records };
  for (const [id, rb] of Object.entries(b.records)) records[id] = records[id] ? mergeRecord(records[id], rb) : rb;

  const byId = new Map<string, MockResult>();
  for (const m of [...a.mockHistory, ...b.mockHistory]) if (!byId.has(m.id)) byId.set(m.id, m);
  const mockHistory = [...byId.values()].sort((x, y) => y.at - x.at).slice(0, MOCK_HISTORY_LIMIT);

  const out: Progress = { version: 1, records, mockHistory, updatedAt: Math.max(a.updatedAt, b.updatedAt) };
  const exam = (b.examDateAt ?? 0) > (a.examDateAt ?? 0) ? b : a;
  if (exam.examDateAt !== undefined) { out.examDateAt = exam.examDateAt; if (exam.examDate) out.examDate = exam.examDate; }
  const last = (b.lastConceptAt ?? 0) > (a.lastConceptAt ?? 0) ? b : a;
  if (last.lastConceptAt !== undefined) { out.lastConceptAt = last.lastConceptAt; if (last.lastConceptId) out.lastConceptId = last.lastConceptId; }
  return out;
}

export function stableStringify(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? 'null' : stableStringify(x))).join(',')}]`;
  const entries = Object.entries(v as Record<string, unknown>)
    .filter(([, x]) => x !== undefined)
    .sort(([k1], [k2]) => (k1 < k2 ? -1 : k1 > k2 ? 1 : 0));
  return `{${entries.map(([k, x]) => `${JSON.stringify(k)}:${stableStringify(x)}`).join(',')}}`;
}

export function sameProgress(a: Progress, b: Progress): boolean {
  return stableStringify({ ...a, updatedAt: 0 }) === stableStringify({ ...b, updatedAt: 0 });
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npm test -- src/lib`
Expected: PASS (shuffle 3, spacedRepetition 10, mockExam 8, stats 6, merge 9)

- [ ] **Step 5: Commit**

```
git add -A
git commit -m "feat: 간격반복·모의고사 판정·통계·병합 로직"
```

---

### Task 4: 저장 — 로컬 백엔드·스토어·Claude 동기화

**Files:**
- Create: `src/store/localBackend.ts`, `src/store/progressStore.ts`, `src/store/claudeSync.ts`, `src/components/SyncBadge.tsx`
- Modify: `src/test/setup.ts`(스토어 초기화 추가), `src/components/AppShell.tsx`(헤더에 SyncBadge), `src/main.tsx`(동기화 시작)
- Test: `src/store/__tests__/localBackend.test.ts`, `progressStore.test.ts`, `claudeSync.test.ts`

**Interfaces:**
- Consumes: `Progress`, `emptyProgress`, `parseProgress`, `isProgressEmpty`, `applyAnswer`, `mergeProgress`, `sameProgress`, `MockResult`, `MOCK_HISTORY_LIMIT` (Task 3)
- Produces:
  - `STORAGE_KEY = 'jg-progress-v1'`, `getStorage(): Storage|null`, `loadLocal(storage, now?) → { progress, status: 'ok'|'empty'|'corrupt'|'unavailable' }`, `saveLocal(storage, p): boolean`
  - `SyncStatus = 'local'|'syncing'|'synced'|'unsaved'`
  - `ProgressState { progress; syncStatus; answer(id, correct); toggleBookmark(id); setExamDate(date?); setLastConcept(id); addMockResult(r); replaceProgress(p); setSyncStatus(s) }`
  - `createProgressStore({ storage, now? })`, `ProgressStoreApi`, `progressStore`(앱 전역), `useProgress(selector)`
  - `startClaudeSync(store, { claude, debounceMs?, timeoutMs? }): () => void`
  - `<SyncBadge />` — 문구: synced `동기화됨`, syncing `동기화 중`, local `기기에만 저장`, unsaved `저장 안 됨`

- [ ] **Step 1: 실패하는 테스트 작성**

`src/store/__tests__/localBackend.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { loadLocal, saveLocal, STORAGE_KEY } from '../localBackend';
import { emptyProgress } from '../../lib/progress';

describe('localBackend', () => {
  it('저장된 값이 없으면 empty', () => {
    expect(loadLocal(localStorage).status).toBe('empty');
  });
  it('저장 후 그대로 읽는다', () => {
    const p = { ...emptyProgress(5), examDate: '2027-03-01', examDateAt: 5 };
    expect(saveLocal(localStorage, p)).toBe(true);
    expect(loadLocal(localStorage)).toEqual({ progress: p, status: 'ok' });
  });
  it('손상 데이터는 보관 키로 옮기고 빈 기록으로 시작', () => {
    localStorage.setItem(STORAGE_KEY, '{broken');
    const r = loadLocal(localStorage, 123);
    expect(r.status).toBe('corrupt');
    expect(r.progress).toEqual(emptyProgress());
    expect(localStorage.getItem('jg-progress-corrupt-123')).toBe('{broken');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
  it('저장소가 없으면 unavailable, 저장은 false', () => {
    expect(loadLocal(null).status).toBe('unavailable');
    expect(saveLocal(null, emptyProgress())).toBe(false);
  });
  it('setItem 예외는 false', () => {
    const broken = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => {} } as unknown as Storage;
    expect(saveLocal(broken, emptyProgress())).toBe(false);
  });
});
```

`src/store/__tests__/progressStore.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { createProgressStore } from '../progressStore';
import { STORAGE_KEY } from '../localBackend';
import { DAY } from '../../lib/progress';

const T = 1_700_000_000_000;
const mk = () => createProgressStore({ storage: localStorage, now: () => T });

describe('progressStore', () => {
  it('answer는 기록을 갱신하고 localStorage에 저장', () => {
    const s = mk();
    s.getState().answer('q1', false);
    expect(s.getState().progress.records.q1).toMatchObject({ attempts: 1, review: { stage: 0, dueAt: T + DAY } });
    expect(s.getState().progress.updatedAt).toBe(T);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).records.q1.attempts).toBe(1);
  });
  it('저장된 기록으로 시작', () => {
    mk().getState().answer('q1', true);
    expect(mk().getState().progress.records.q1.correct).toBe(1);
  });
  it('북마크 토글은 시도 수를 늘리지 않는다', () => {
    const s = mk();
    s.getState().toggleBookmark('q2');
    expect(s.getState().progress.records.q2).toMatchObject({ attempts: 0, bookmarked: true, bookmarkAt: T });
    s.getState().toggleBookmark('q2');
    expect(s.getState().progress.records.q2.bookmarked).toBe(false);
  });
  it('시험일 설정·해제는 변경 시각을 남긴다', () => {
    const s = mk();
    s.getState().setExamDate('2027-03-01');
    expect(s.getState().progress).toMatchObject({ examDate: '2027-03-01', examDateAt: T });
    s.getState().setExamDate(undefined);
    expect(s.getState().progress.examDate).toBeUndefined();
    expect(s.getState().progress.examDateAt).toBe(T);
  });
  it('모의고사 기록은 최신순 20개', () => {
    const s = mk();
    for (let i = 0; i < 22; i++) s.getState().addMockResult({ id: `m${i}`, at: i, perSubject: [], average: 0, passed: false, durationSec: 0 });
    const h = s.getState().progress.mockHistory;
    expect(h).toHaveLength(20);
    expect(h[0].id).toBe('m21');
  });
  it('저장소가 없으면 unsaved 상태', () => {
    expect(createProgressStore({ storage: null }).getState().syncStatus).toBe('unsaved');
  });
});
```

`src/store/__tests__/claudeSync.test.ts`
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createProgressStore } from '../progressStore';
import { startClaudeSync, type SnapLike, type DocRefLike } from '../claudeSync';
import { emptyProgress } from '../../lib/progress';

function fakeDb() {
  const listeners: ((s: SnapLike) => void)[] = [];
  const writes: any[] = [];
  const ref: DocRefLike = {
    async set(d) { writes.push(d); },
    onSnapshot(next) { listeners.push(next); return () => {}; },
  };
  const doc = vi.fn(() => ref);
  return {
    db: { doc }, doc, writes,
    emit(data: unknown | undefined, fromCache = false) {
      listeners.forEach((l) => l({ exists: data !== undefined, data: () => data, metadata: { fromCache } }));
    },
  };
}
const claudeWith = (db: unknown, user: unknown = { id: async () => 'u1' }) => ({
  use: async (name: string) => (name === 'db' ? db : name === 'user' ? user : null),
});
const flush = () => vi.advanceTimersByTimeAsync(0);

describe('startClaudeSync', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('claude가 없으면 아무것도 하지 않는다', () => {
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: undefined });
    expect(s.getState().syncStatus).toBe('local');
  });

  it('db를 쓸 수 없으면 local', async () => {
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: { use: async () => null } });
    await flush();
    expect(s.getState().syncStatus).toBe('local');
  });

  it('본인 문서를 구독하고 원격의 최신 기록을 병합', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 10 });
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    expect(f.doc).toHaveBeenCalledWith('data/users/u1/progress');
    f.emit({ ...emptyProgress(50), records: { q: { attempts: 2, correct: 1, lastResult: 'correct', lastAt: 50 } } });
    expect(s.getState().progress.records.q.attempts).toBe(2);
    expect(s.getState().syncStatus).toBe('synced');
  });

  it('원격 문서가 없고 로컬 기록이 있으면 한 번 올린다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 10 });
    s.getState().answer('q', false);
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    f.emit(undefined);
    await flush();
    expect(f.writes).toHaveLength(1);
    expect(f.writes[0].records.q.attempts).toBe(1);
  });

  it('양쪽 다 비어 있으면 쓰지 않는다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    f.emit(undefined);
    await flush();
    expect(f.writes).toHaveLength(0);
  });

  it('동기화 후 로컬 변경은 디바운스 뒤 병합본을 쓴다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 100 });
    startClaudeSync(s, { claude: claudeWith(f.db), debounceMs: 2000 });
    await flush();
    f.emit({ ...emptyProgress(1), records: { r: { attempts: 1, correct: 1, lastResult: 'correct', lastAt: 1 } } });
    await flush();
    s.getState().answer('q', true);
    await vi.advanceTimersByTimeAsync(1999);
    expect(f.writes).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(f.writes).toHaveLength(1);
    expect(Object.keys(f.writes[0].records).sort()).toEqual(['q', 'r']);
  });

  it('캐시 스냅샷은 무시한다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    f.emit({ ...emptyProgress(), records: { q: { attempts: 9, correct: 9, lastResult: 'correct', lastAt: 9 } } }, true);
    expect(s.getState().progress.records.q).toBeUndefined();
    expect(s.getState().syncStatus).toBe('syncing');
  });

  it('응답이 없으면 시간 초과 후 local', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: claudeWith(f.db), timeoutMs: 10000 });
    await vi.advanceTimersByTimeAsync(10000);
    expect(s.getState().syncStatus).toBe('local');
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- src/store`
Expected: FAIL — 모듈 없음.

- [ ] **Step 3: 구현**

`src/store/localBackend.ts`
```ts
import { emptyProgress, parseProgress, type Progress } from '../lib/progress';

export const STORAGE_KEY = 'jg-progress-v1';
export type LoadStatus = 'ok' | 'empty' | 'corrupt' | 'unavailable';

export function getStorage(): Storage | null {
  try {
    const s = window.localStorage;
    s.setItem('__jg_probe', '1');
    s.removeItem('__jg_probe');
    return s;
  } catch {
    return null;
  }
}

export function loadLocal(storage: Storage | null, now = Date.now()): { progress: Progress; status: LoadStatus } {
  if (!storage) return { progress: emptyProgress(), status: 'unavailable' };
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return { progress: emptyProgress(), status: 'empty' };
  let parsed: Progress | null = null;
  try { parsed = parseProgress(JSON.parse(raw)); } catch { parsed = null; }
  if (parsed) return { progress: parsed, status: 'ok' };
  try {
    storage.setItem(`jg-progress-corrupt-${now}`, raw);
    storage.removeItem(STORAGE_KEY);
  } catch { /* 보관에 실패해도 빈 기록으로 계속 */ }
  return { progress: emptyProgress(), status: 'corrupt' };
}

export function saveLocal(storage: Storage | null, p: Progress): boolean {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY, JSON.stringify(p)); return true; } catch { return false; }
}
```

`src/store/progressStore.ts`
```ts
import { createStore, useStore } from 'zustand';
import { MOCK_HISTORY_LIMIT, type MockResult, type Progress, type QuestionRecord } from '../lib/progress';
import { applyAnswer } from '../lib/spacedRepetition';
import { getStorage, loadLocal, saveLocal } from './localBackend';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'unsaved';

export interface ProgressState {
  progress: Progress;
  syncStatus: SyncStatus;
  answer(questionId: string, correct: boolean): void;
  toggleBookmark(questionId: string): void;
  setExamDate(date: string | undefined): void;
  setLastConcept(conceptId: string): void;
  addMockResult(result: MockResult): void;
  replaceProgress(p: Progress): void;
  setSyncStatus(s: SyncStatus): void;
}

export function createProgressStore({ storage, now = Date.now }: { storage: Storage | null; now?: () => number }) {
  const loaded = loadLocal(storage, now());
  const store = createStore<ProgressState>()((set, get) => {
    const update = (fn: (p: Progress, t: number) => Progress) => {
      const t = now();
      set({ progress: { ...fn(get().progress, t), updatedAt: t } });
    };
    return {
      progress: loaded.progress,
      syncStatus: storage ? 'local' : 'unsaved',
      answer: (id, correct) =>
        update((p, t) => ({ ...p, records: { ...p.records, [id]: applyAnswer(p.records[id], correct, t) } })),
      toggleBookmark: (id) =>
        update((p, t) => {
          const prev = p.records[id];
          const rec: QuestionRecord = prev ? { ...prev } : { attempts: 0, correct: 0, lastResult: 'wrong', lastAt: 0 };
          rec.bookmarked = !prev?.bookmarked;
          rec.bookmarkAt = t;
          return { ...p, records: { ...p.records, [id]: rec } };
        }),
      setExamDate: (date) =>
        update((p, t) => {
          const next: Progress = { ...p, examDateAt: t };
          if (date) next.examDate = date; else delete next.examDate;
          return next;
        }),
      setLastConcept: (conceptId) => update((p, t) => ({ ...p, lastConceptId: conceptId, lastConceptAt: t })),
      addMockResult: (r) =>
        update((p) => ({ ...p, mockHistory: [r, ...p.mockHistory].sort((a, b) => b.at - a.at).slice(0, MOCK_HISTORY_LIMIT) })),
      replaceProgress: (p) => set({ progress: p }),
      setSyncStatus: (s) => set({ syncStatus: s }),
    };
  });
  store.subscribe((s, prev) => {
    if (s.progress === prev.progress) return;
    const ok = saveLocal(storage, s.progress);
    if (!ok && s.syncStatus === 'local') store.setState({ syncStatus: 'unsaved' });
  });
  return store;
}

export type ProgressStoreApi = ReturnType<typeof createProgressStore>;

export const progressStore = createProgressStore({ storage: getStorage() });

/** 셀렉터는 상태 조각만 반환할 것(새 객체 반환 금지). */
export function useProgress<T>(selector: (s: ProgressState) => T): T {
  return useStore(progressStore, selector);
}
```

`src/store/claudeSync.ts`
```ts
import { mergeProgress, sameProgress } from '../lib/merge';
import { emptyProgress, isProgressEmpty, parseProgress, type Progress } from '../lib/progress';
import type { ProgressStoreApi, SyncStatus } from './progressStore';

export interface SnapLike { exists: boolean; data(): unknown; metadata?: { fromCache?: boolean } }
export interface DocRefLike {
  set(data: unknown): Promise<unknown>;
  onSnapshot(next: (s: SnapLike) => void, error?: (e: unknown) => void): () => void;
}
export interface DbLike { doc(path: string): DocRefLike }
export interface UserLike { id(): Promise<string> }
export interface ClaudeLike { use(name: string): Promise<unknown> }

export function startClaudeSync(
  store: ProgressStoreApi,
  { claude, debounceMs = 2000, timeoutMs = 10000 }: { claude: ClaudeLike | undefined; debounceMs?: number; timeoutMs?: number },
): () => void {
  if (!claude || typeof claude.use !== 'function') return () => {};
  let stopped = false;
  let remote: Progress | null = null;
  let writing = false;
  let pending = false;
  let debounce: ReturnType<typeof setTimeout> | undefined;
  let unsubSnap: (() => void) | undefined;
  let unsubStore: (() => void) | undefined;

  const setStatus = (s: SyncStatus) => { if (!stopped) store.getState().setSyncStatus(s); };
  const plain = (p: Progress) => JSON.parse(JSON.stringify(p)) as Progress;

  setStatus('syncing');
  const giveUp = setTimeout(() => { if (remote === null) setStatus('local'); }, timeoutMs);

  async function flush(ref: DocRefLike): Promise<void> {
    if (stopped || remote === null) return;
    if (writing) { pending = true; return; }
    const merged = mergeProgress(store.getState().progress, remote);
    if (sameProgress(merged, remote) || isProgressEmpty(merged)) return;
    writing = true;
    setStatus('syncing');
    try {
      await ref.set(plain(merged));
      remote = merged;
      setStatus('synced');
    } catch {
      setStatus('local');
    } finally {
      writing = false;
      if (pending) { pending = false; void flush(ref); }
    }
  }

  void (async () => {
    try {
      const [db, user] = (await Promise.all([claude.use('db'), claude.use('user')])) as [DbLike | null, UserLike | null];
      if (stopped) return;
      if (!db || !user) { clearTimeout(giveUp); setStatus('local'); return; }
      const uid = await user.id();
      const ref = db.doc(`data/users/${uid}/progress`);
      unsubSnap = ref.onSnapshot(
        (snap) => {
          if (snap.metadata?.fromCache) return;
          remote = (snap.exists ? parseProgress(snap.data()) : null) ?? emptyProgress();
          clearTimeout(giveUp);
          const local = store.getState().progress;
          const merged = mergeProgress(local, remote);
          if (!sameProgress(merged, local)) store.getState().replaceProgress(merged);
          setStatus('synced');
          void flush(ref);
        },
        () => setStatus('local'),
      );
      unsubStore = store.subscribe((s, prev) => {
        if (s.progress === prev.progress) return;
        clearTimeout(debounce);
        debounce = setTimeout(() => void flush(ref), debounceMs);
      });
    } catch {
      clearTimeout(giveUp);
      setStatus('local');
    }
  })();

  return () => {
    stopped = true;
    clearTimeout(giveUp);
    clearTimeout(debounce);
    unsubSnap?.();
    unsubStore?.();
  };
}
```

`src/components/SyncBadge.tsx`
```tsx
import { useProgress } from '../store/progressStore';

const LABEL = { synced: '동기화됨', syncing: '동기화 중', local: '기기에만 저장', unsaved: '저장 안 됨' } as const;

export default function SyncBadge() {
  const status = useProgress((s) => s.syncStatus);
  return <span className={`sync-badge sync-${status}`} role="status">{LABEL[status]}</span>;
}
```

`src/test/setup.ts` — `afterEach`에 전역 스토어 초기화 추가:
```ts
import { progressStore } from '../store/progressStore';
import { emptyProgress } from '../lib/progress';
// afterEach 안:
progressStore.setState({ progress: emptyProgress(), syncStatus: 'local' });
```

`src/components/AppShell.tsx` — 헤더 오른쪽에 `<SyncBadge />` 추가.

`src/main.tsx` — 렌더 전에:
```ts
import { progressStore } from './store/progressStore';
import { startClaudeSync, type ClaudeLike } from './store/claudeSync';
startClaudeSync(progressStore, { claude: (window as unknown as { claude?: ClaudeLike }).claude });
```

`theme.css`에 배지 스타일 추가: `.sync-badge { font-size: .72rem; padding: 2px 8px; border-radius: 999px; background: var(--surface-2); color: var(--muted); } .sync-synced { color: var(--ok); } .sync-unsaved { color: var(--bad); }`

- [ ] **Step 4: 테스트 통과 확인**

Run: `npm test`
Expected: 전체 PASS (store: localBackend 5, progressStore 6, claudeSync 8 포함)

- [ ] **Step 5: Commit**

```
git add -A
git commit -m "feat: 학습 기록 스토어와 로컬 저장·Claude 동기화"
```
