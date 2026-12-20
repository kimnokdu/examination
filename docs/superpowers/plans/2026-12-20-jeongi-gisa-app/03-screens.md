# 03 · 화면 (Task 7~10)

공통 제약은 `00-overview.md`의 Global Constraints를 따른다. 화면 작업을 시작하기 전에 claude-artifacts `guide`의 `design` 주제를 한 번 읽고 그 규칙(대비·여백·타이포)을 `theme.css`에 반영한다.

**화면 테스트 공통 헬퍼** — `src/test/renderApp.tsx`
```tsx
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { progressStore } from '../store/progressStore';
import { emptyProgress, type Progress } from '../lib/progress';

export function renderApp(path: string, progress: Partial<Progress> = {}) {
  progressStore.setState({ progress: { ...emptyProgress(), ...progress } });
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}
```

### Task 7: 홈·과목·개념 카드

**Files:**
- Create: `src/lib/date.ts`, `src/components/AccuracyBar.tsx`, `src/components/Stars.tsx`, `src/components/SubjectBadge.tsx`, `src/test/renderApp.tsx`
- Replace: `src/features/home/HomePage.tsx`, `src/features/subjects/SubjectsPage.tsx`, `src/features/subjects/SubjectDetailPage.tsx`, `src/features/concept/ConceptPage.tsx`
- Test: `src/lib/__tests__/date.test.ts`, `src/features/__tests__/home.test.tsx`, `src/features/__tests__/subjects.test.tsx`

**Interfaces:**
- Consumes: 콘텐츠 조회 함수(Task 2), `useProgress`/`progressStore`(Task 4), `subjectAccuracy`·`accuracyFor`(Task 3), `dueQuestionIds`(Task 3), `Visual`(Task 5), `RichText`/`Tex`(Task 2)
- Produces:
  - `daysUntil(dateStr, now): number`, `formatDday(n): string`, `formatDue(dueAt, now): string`
  - `<AccuracyBar label rate attempted? marks?=[40,60]>` — rate null이면 `미응시`
  - `<Stars n>` — `★`×n + `☆`×(3−n), `aria-label="출제빈도 n/3"`
  - `<SubjectBadge subject>` — 과목 약칭 + 색 점
  - 개념 카드 화면(`/concepts/:id`)의 "이 개념 문제 풀기" 링크 → `/quiz/run?src=concept&id=<id>`

- [ ] **Step 1: 날짜 헬퍼 테스트**

`src/lib/__tests__/date.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { daysUntil, formatDday, formatDue } from '../date';
import { DAY } from '../progress';

const now = new Date(2026, 11, 20, 15, 30).getTime(); // 2026-12-20 15:30 로컬

describe('date', () => {
  it('daysUntil은 로컬 날짜 기준', () => {
    expect(daysUntil('2026-12-20', now)).toBe(0);
    expect(daysUntil('2026-12-21', now)).toBe(1);
    expect(daysUntil('2027-03-01', now)).toBe(71);
    expect(daysUntil('2026-12-18', now)).toBe(-2);
  });
  it('formatDday', () => {
    expect(formatDday(10)).toBe('D-10');
    expect(formatDday(0)).toBe('D-DAY');
    expect(formatDday(-3)).toBe('D+3');
  });
  it('formatDue', () => {
    expect(formatDue(now - 1, now)).toBe('오늘 복습');
    expect(formatDue(now + 3 * DAY, now)).toBe('3일 후');
    expect(formatDue(now + 2 * 3600_000, now)).toBe('1일 후');
  });
});
```

- [ ] **Step 2: 실패 확인 후 구현**

Run: `npm test -- src/lib/__tests__/date.test.ts` → FAIL

`src/lib/date.ts`
```ts
import { DAY } from './progress';

const midnight = (t: number) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };

export function daysUntil(dateStr: string, now: number): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.round((new Date(y, m - 1, d).getTime() - midnight(now)) / DAY);
}
export function formatDday(n: number): string {
  return n > 0 ? `D-${n}` : n === 0 ? 'D-DAY' : `D+${-n}`;
}
export function formatDue(dueAt: number, now: number): string {
  if (dueAt <= now) return '오늘 복습';
  return `${Math.max(1, Math.ceil((dueAt - now) / DAY))}일 후`;
}
```

Run again → PASS (3 tests)

- [ ] **Step 3: 화면 테스트 작성**

`src/features/__tests__/home.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { progressStore } from '../../store/progressStore';
import { allQuestions } from '../../content';

describe('홈', () => {
  it('첫 실행: 빈 상태 안내, NaN 없음, 시험일 설정 유도', () => {
    const { container } = renderApp('/');
    expect(screen.getByText(/아직 푼 문제가 없어요/)).toBeInTheDocument();
    expect(screen.getByLabelText('시험일')).toBeInTheDocument();
    expect(screen.getByText('오늘 복습할 문제가 없어요')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('시험일을 입력하면 D-day가 보인다', () => {
    renderApp('/');
    fireEvent.change(screen.getByLabelText('시험일'), { target: { value: '2099-01-01' } });
    expect(progressStore.getState().progress.examDate).toBe('2099-01-01');
    expect(screen.getByText(/^D-\d+$/)).toBeInTheDocument();
  });

  it('복습할 문제 수와 과목별 정답률', () => {
    const q = allQuestions[0];
    renderApp('/', { records: { [q.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: 0 } } } });
    expect(screen.getByText('오늘 복습할 문제 1개')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '복습 시작' })).toHaveAttribute('href', '/quiz/run?src=review');
    expect(screen.getAllByText('0%').length).toBeGreaterThan(0);
  });

  it('이어서 학습 링크', () => {
    renderApp('/', { lastConceptId: 'em-gauss', lastConceptAt: 1 });
    expect(screen.getByRole('link', { name: /이어서 학습/ })).toHaveAttribute('href', '/concepts/em-gauss');
  });
});
```

`src/features/__tests__/subjects.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { progressStore } from '../../store/progressStore';
import { getConcept, questionsByConcept } from '../../content';

describe('과목·개념', () => {
  it('과목 목록 5개', () => {
    renderApp('/subjects');
    for (const n of ['전기자기학', '전력공학', '전기기기', '회로이론 및 제어공학', '전기설비기술기준']) {
      expect(screen.getByRole('link', { name: new RegExp(n) })).toBeInTheDocument();
    }
  });

  it('과목 상세: 단원과 개념 링크', () => {
    renderApp('/subjects/em');
    expect(screen.getByRole('heading', { name: '전기자기학' })).toBeInTheDocument();
    expect(screen.getByText('정전계')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /쿨롱·가우스 법칙과 전계/ })).toHaveAttribute('href', '/concepts/em-gauss');
  });

  it('없는 과목은 찾을 수 없음', () => {
    renderApp('/subjects/zz');
    expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
  });

  it('개념 카드: 공식·포인트·함정·문제 풀기, 마지막 개념 기록', () => {
    const c = getConcept('em-gauss')!;
    const { container } = renderApp('/concepts/em-gauss');
    expect(screen.getByRole('heading', { name: c.title })).toBeInTheDocument();
    expect(screen.getByLabelText('출제빈도 3/3')).toBeInTheDocument();
    expect(screen.getByText('🎯 시험 포인트')).toBeInTheDocument();
    expect(screen.getByText('⚠️ 함정')).toBeInTheDocument();
    expect(container.querySelectorAll('.formula').length).toBe(c.formulas.length);
    expect(container.querySelector('svg.viz-svg')).not.toBeNull();
    const n = questionsByConcept('em-gauss').length;
    expect(screen.getByRole('link', { name: `이 개념 문제 풀기 (${n}문항)` })).toHaveAttribute('href', '/quiz/run?src=concept&id=em-gauss');
    expect(progressStore.getState().progress.lastConceptId).toBe('em-gauss');
  });

  it('없는 개념은 찾을 수 없음', () => {
    renderApp('/concepts/zz');
    expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
  });
});
```

Run: `npm test -- src/features` → FAIL

- [ ] **Step 4: 공통 컴포넌트 구현**

`src/components/Stars.tsx`
```tsx
export default function Stars({ n }: { n: 1 | 2 | 3 }) {
  return <span className="stars" aria-label={`출제빈도 ${n}/3`}>{'★'.repeat(n)}{'☆'.repeat(3 - n)}</span>;
}
```

`src/components/SubjectBadge.tsx`
```tsx
import { getSubject } from '../content';
import type { SubjectId } from '../content/types';
export default function SubjectBadge({ subject }: { subject: SubjectId }) {
  const s = getSubject(subject)!;
  return <span className="subject-badge"><i style={{ background: `var(${s.colorVar})` }} />{s.short}</span>;
}
```

`src/components/AccuracyBar.tsx`
```tsx
export default function AccuracyBar({ label, rate, attempted, marks = [40, 60] }: {
  label: string; rate: number | null; attempted?: number; marks?: number[];
}) {
  const pct = rate === null ? null : Math.round(rate * 100);
  const tone = pct === null ? '' : pct < 40 ? 'bad' : pct < 60 ? 'warn' : 'ok';
  return (
    <div className="acc">
      <div className="acc-head">
        <span>{label}</span>
        <span className={`acc-val ${tone}`}>{pct === null ? '미응시' : `${pct}%`}{attempted ? <small className="muted"> · {attempted}문항</small> : null}</span>
      </div>
      <div className="acc-track" role="img" aria-label={`${label} 정답률 ${pct === null ? '미응시' : `${pct}%`}`}>
        {pct !== null && <div className={`acc-fill ${tone}`} style={{ width: `${pct}%` }} />}
        {marks.map((m) => <span key={m} className="acc-mark" style={{ left: `${m}%` }} title={`${m}점`} />)}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: 화면 구현**

**`HomePage.tsx`** — 위에서부터 카드 4개.
1. **D-day 카드**: `progress.examDate`가 있으면 큰 글씨 `formatDday(daysUntil(examDate, Date.now()))` + 날짜, 없으면 `시험일을 설정하면 D-day를 보여드려요`. 항상 `<input type="date" aria-label="시험일" value={examDate ?? ''}>`, `onChange`에서 값이 비면 `setExamDate(undefined)`, 아니면 `setExamDate(value)`.
2. **오늘의 복습 카드**: `due = dueQuestionIds(records, Date.now()).filter(getQuestion)`; `due.length>0`이면 `오늘 복습할 문제 {n}개` + `<Link className="btn primary" to="/quiz/run?src=review">복습 시작</Link>`, 아니면 `오늘 복습할 문제가 없어요`.
3. **이어서 학습**: `lastConceptId`의 개념이 있으면 `<Link to={'/concepts/'+id}>이어서 학습: {title}</Link>`.
4. **과목별 정답률**: 5과목 `AccuracyBar`(label=과목명, `subjectAccuracy`), 아래 범례 `세로선: 과락 40 · 합격 60`. 전체 시도 0이면 카드 위에 `아직 푼 문제가 없어요. 과목 탭에서 개념부터 시작해 보세요.`
- 레코드는 `useProgress((s) => s.progress)`로 받고 파생값은 `useMemo`.

**`SubjectsPage.tsx`** — `<h1>과목</h1>`, 과목마다 카드형 `<Link to={'/subjects/'+id}>`: 색 띠, 과목명, `개념 n개 · 문제 m문항`, 진도 `progressRatio` 막대.

**`SubjectDetailPage.tsx`** — `getSubject(subjectId)` 없으면 `<NotFound/>`. `<h1>{name}</h1>`, `unitsOfSubject` 순서대로 `<h2>{unit}</h2>` + 개념 링크 목록: 제목, `<Stars>`, `n문항`, 그 개념 문항 중 시도한 것이 있으면 정답률 작은 글씨.

**`ConceptPage.tsx`** — `getConcept(conceptId)` 없으면 `<NotFound/>`. 마운트 시(`useEffect([id])`) `setLastConcept(id)`. 구성:
- 상단: `<SubjectBadge>` · 단원 · `<Stars>`, `<h1>{title}</h1>`
- 핵심 요약: `<ul>` 각 줄 `<RichText>`
- 공식: `<div className="formulas">` 안에 항목마다 `<div className="formula"><span className="formula-label">{label}</span><Tex tex display /></div>`
- 도해: `visual`이 있으면 `<Visual spec={visual} />`
- 표: `tables`마다 `<table>`(제목 caption, 셀은 `RichText`)
- `<h2>🎯 시험 포인트</h2>` 목록, `<h2>⚠️ 함정</h2>` 목록
- `ref`가 있으면 `근거: {ref}` 작은 글씨
- 하단 고정 버튼: `<Link className="btn primary" to={'/quiz/run?src=concept&id='+id}>이 개념 문제 풀기 ({n}문항)</Link>`

`theme.css` 추가: `.stars{color:var(--warn);letter-spacing:1px}`, `.subject-badge{display:inline-flex;align-items:center;gap:6px;font-size:.8rem;color:var(--muted)} .subject-badge i{width:8px;height:8px;border-radius:50%;display:inline-block}`, `.acc{margin:10px 0}.acc-head{display:flex;justify-content:space-between;font-size:.9rem}.acc-track{position:relative;height:10px;border-radius:6px;background:var(--surface-2);margin-top:4px;overflow:hidden}.acc-fill{height:100%;background:var(--accent)}.acc-fill.ok,.acc-val.ok{background:var(--ok)}.acc-val.ok{background:none;color:var(--ok)}.acc-fill.warn{background:var(--warn)}.acc-val.warn{color:var(--warn)}.acc-fill.bad{background:var(--bad)}.acc-val.bad{color:var(--bad)}.acc-mark{position:absolute;top:0;bottom:0;width:2px;background:var(--text);opacity:.35}`, `.formulas{display:grid;gap:8px}.formula{background:var(--surface-2);border-radius:10px;padding:8px 12px;overflow-x:auto}.formula-label{display:block;font-size:.78rem;color:var(--muted)}`, `.tex-block{display:block;overflow-x:auto;overflow-y:hidden}`, 표 `table{width:100%;border-collapse:collapse;font-size:.88rem}th,td{border:1px solid var(--line);padding:6px 8px;text-align:left}caption{text-align:left;font-weight:600;margin-bottom:4px}`, `.sticky-cta{position:sticky;bottom:calc(var(--tabbar-h) + 8px);display:flex;justify-content:center;margin-top:16px}`.

- [ ] **Step 6: 테스트 통과 확인**

Run: `npm test`
Expected: 전체 PASS (date 3, home 4, subjects 5 포함)

- [ ] **Step 7: Commit**

```
git add -A
git commit -m "feat: 홈 대시보드·과목 목록·개념 카드 화면"
```

---

### Task 8: 문제 풀이(목록 구성·문제·단계별 해설)

**Files:**
- Create: `src/features/quiz/buildQuestionList.ts`, `src/features/quiz/QuestionView.tsx`, `src/features/quiz/SolutionPanel.tsx`
- Replace: `src/features/quiz/QuizSetupPage.tsx`, `src/features/quiz/QuizRunPage.tsx`
- Test: `src/features/quiz/__tests__/buildQuestionList.test.ts`, `src/features/__tests__/quiz.test.tsx`

**Interfaces:**
- Consumes: 콘텐츠 조회(Task 2), `shuffle`/`Rng`, `dueQuestionIds`/`wrongQuestionIds`/`bookmarkedQuestionIds`, `QuestionRecord`(Task 3), `progressStore`(Task 4), `Visual`(Task 5)
- Produces:
  - `QuizList { title: string; questions: Question[]; backTo: string }`
  - `buildQuestionList(params: URLSearchParams, ctx: { records; now; rng }): QuizList`
  - `<QuestionView question selected checked onSelect numberLabel>`
  - `<SolutionPanel question chosen />` — Task 9 결과 화면에서도 재사용
  - 쿼리: `src=concept&id=` · `src=unit&subject=&unit=` · `src=subject&subject=&n=` · `src=review` · `src=wrong` · `src=bookmark` · `src=question&id=`

- [ ] **Step 1: buildQuestionList 테스트**

`src/features/quiz/__tests__/buildQuestionList.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { buildQuestionList } from '../buildQuestionList';
import { questionsByConcept, questionsBySubject, questionsByUnit, allQuestions } from '../../../content';
import { mulberry32 } from '../../../lib/shuffle';
import type { QuestionRecord } from '../../../lib/progress';

const ctx = (records: Record<string, QuestionRecord> = {}) => ({ records, now: 1000, rng: mulberry32(1) });
const P = (s: string) => new URLSearchParams(s);
const wrong = (dueAt: number): QuestionRecord => ({ attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt } });

describe('buildQuestionList', () => {
  it('개념별', () => {
    const r = buildQuestionList(P('src=concept&id=em-gauss'), ctx());
    expect(r.questions.map((q) => q.id)).toEqual(questionsByConcept('em-gauss').map((q) => q.id));
    expect(r.backTo).toBe('/concepts/em-gauss');
  });
  it('단원별', () => {
    const r = buildQuestionList(P('src=unit&subject=em&unit=정전계'), ctx());
    expect(r.questions.map((q) => q.id)).toEqual(questionsByUnit('em', '정전계').map((q) => q.id));
    expect(r.title).toBe('정전계');
  });
  it('과목 랜덤 n개(최대 과목 문항 수)', () => {
    const r = buildQuestionList(P('src=subject&subject=em&n=2'), ctx());
    expect(r.questions).toHaveLength(Math.min(2, questionsBySubject('em').length));
    expect(r.questions.every((q) => q.subject === 'em')).toBe(true);
  });
  it('복습: 기한 지난 것만, 콘텐츠에 없는 ID는 무시', () => {
    const [a, b] = allQuestions;
    const r = buildQuestionList(P('src=review'), ctx({ [a.id]: wrong(10), [b.id]: wrong(5000), 'zz-q99': wrong(1) }));
    expect(r.questions.map((q) => q.id)).toEqual([a.id]);
  });
  it('오답 전체·북마크·단일 문항', () => {
    const [a, b] = allQuestions;
    const records = { [a.id]: wrong(5000), [b.id]: { attempts: 0, correct: 0, lastResult: 'wrong' as const, lastAt: 0, bookmarked: true, bookmarkAt: 1 } };
    expect(buildQuestionList(P('src=wrong'), ctx(records)).questions.map((q) => q.id)).toEqual([a.id]);
    expect(buildQuestionList(P('src=bookmark'), ctx(records)).questions.map((q) => q.id)).toEqual([b.id]);
    expect(buildQuestionList(P(`src=question&id=${b.id}`), ctx()).questions.map((q) => q.id)).toEqual([b.id]);
  });
  it('알 수 없는 요청은 빈 목록', () => {
    for (const s of ['', 'src=concept&id=zz', 'src=subject&subject=zz', 'src=unit&subject=em&unit=없음', 'src=what']) {
      const r = buildQuestionList(P(s), ctx());
      expect(r.questions).toEqual([]);
      expect(r.title).toBe('문제를 찾을 수 없음');
    }
  });
});
```

- [ ] **Step 2: 실패 확인 후 구현**

Run: `npm test -- src/features/quiz` → FAIL

`src/features/quiz/buildQuestionList.ts`
```ts
import type { Question, SubjectId } from '../../content/types';
import { getConcept, getQuestion, getSubject, questionsByConcept, questionsBySubject, questionsByUnit } from '../../content';
import type { QuestionRecord } from '../../lib/progress';
import { shuffle, type Rng } from '../../lib/shuffle';
import { bookmarkedQuestionIds, dueQuestionIds, wrongQuestionIds } from '../../lib/spacedRepetition';

export interface QuizList { title: string; questions: Question[]; backTo: string }

const NOT_FOUND: QuizList = { title: '문제를 찾을 수 없음', questions: [], backTo: '/quiz' };
const idsToQuestions = (ids: string[]) => ids.map(getQuestion).filter((q): q is Question => !!q);
const clampInt = (raw: string | null, min: number, max: number, dflt: number) => {
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};

export function buildQuestionList(
  params: URLSearchParams,
  ctx: { records: Record<string, QuestionRecord>; now: number; rng: Rng },
): QuizList {
  switch (params.get('src')) {
    case 'concept': {
      const c = getConcept(params.get('id') ?? '');
      return c ? { title: c.title, questions: questionsByConcept(c.id), backTo: `/concepts/${c.id}` } : NOT_FOUND;
    }
    case 'unit': {
      const s = getSubject(params.get('subject') ?? '');
      const unit = params.get('unit') ?? '';
      const qs = s ? questionsByUnit(s.id as SubjectId, unit) : [];
      return qs.length ? { title: unit, questions: qs, backTo: '/quiz' } : NOT_FOUND;
    }
    case 'subject': {
      const s = getSubject(params.get('subject') ?? '');
      if (!s) return NOT_FOUND;
      const n = clampInt(params.get('n'), 1, 50, 10);
      return { title: `${s.name} 랜덤`, questions: shuffle(questionsBySubject(s.id), ctx.rng).slice(0, n), backTo: '/quiz' };
    }
    case 'review':
      return { title: '오늘의 복습', questions: idsToQuestions(dueQuestionIds(ctx.records, ctx.now)), backTo: '/review' };
    case 'wrong':
      return { title: '오답 전체', questions: idsToQuestions(wrongQuestionIds(ctx.records)), backTo: '/review' };
    case 'bookmark':
      return { title: '북마크', questions: idsToQuestions(bookmarkedQuestionIds(ctx.records)), backTo: '/review' };
    case 'question': {
      const q = getQuestion(params.get('id') ?? '');
      return q ? { title: '문제', questions: [q], backTo: '/review' } : NOT_FOUND;
    }
    default:
      return NOT_FOUND;
  }
}
```

Run again → PASS (6 tests)

- [ ] **Step 3: 풀이 흐름 화면 테스트**

`src/features/__tests__/quiz.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { progressStore } from '../../store/progressStore';
import { questionsByConcept } from '../../content';

const qs = questionsByConcept('em-gauss');
const choiceButtons = () => within(screen.getByRole('group', { name: '보기' })).getAllByRole('button');

describe('문제 풀이', () => {
  it('선택 → 확인 → 정답 표시 → 단계별 해설', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    const q = qs[0];
    expect(screen.getByText(`1 / ${qs.length}`)).toBeInTheDocument();
    const check = screen.getByRole('button', { name: '확인' });
    expect(check).toBeDisabled();
    await userEvent.click(choiceButtons()[q.answer]);
    await userEvent.click(check);
    expect(screen.getByText('정답입니다')).toBeInTheDocument();
    expect(screen.getByText('단계 1')).toBeInTheDocument();
    if (q.steps.length > 1) {
      await userEvent.click(screen.getByRole('button', { name: '다음 단계' }));
      expect(screen.getByText('단계 2')).toBeInTheDocument();
    }
    expect(progressStore.getState().progress.records[q.id]).toMatchObject({ attempts: 1, correct: 1 });
  });

  it('오답이면 정답 번호를 알려주고 오답노트에 들어간다', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    const q = qs[0];
    const wrongIdx = (q.answer + 1) % 4;
    await userEvent.click(choiceButtons()[wrongIdx]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(screen.getByText(new RegExp(`오답입니다 · 정답 ${'①②③④'[q.answer]}`))).toBeInTheDocument();
    expect(progressStore.getState().progress.records[q.id].review?.stage).toBe(0);
  });

  it('확인을 두 번 눌러도 한 번만 기록', async () => {
    renderApp('/quiz/run?src=concept&id=em-gauss');
    await userEvent.click(choiceButtons()[0]);
    const check = screen.getByRole('button', { name: '확인' });
    await userEvent.dblClick(check);
    expect(progressStore.getState().progress.records[qs[0].id].attempts).toBe(1);
  });

  it('마지막 문제 후 결과 요약', async () => {
    renderApp(`/quiz/run?src=question&id=${qs[0].id}`);
    await userEvent.click(choiceButtons()[qs[0].answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    await userEvent.click(screen.getByRole('button', { name: '결과 보기' }));
    expect(screen.getByText('1 / 1 정답')).toBeInTheDocument();
  });

  it('복습 세션 중 문제가 졸업해도 목록은 그대로', async () => {
    const [a, b] = qs;
    renderApp('/quiz/run?src=review', {
      records: {
        [a.id]: { attempts: 2, correct: 1, lastResult: 'correct', lastAt: 0, review: { stage: 1, dueAt: 0 } },
        [b.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: 1 } },
      },
    });
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    await userEvent.click(choiceButtons()[a.answer]);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(progressStore.getState().progress.records[a.id].review).toBeUndefined();
    await userEvent.click(screen.getByRole('button', { name: '다음 문제' }));
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
  });

  it('풀 문제가 없으면 안내', () => {
    renderApp('/quiz/run?src=review');
    expect(screen.getByText('풀 문제가 없어요')).toBeInTheDocument();
  });

  it('문제 탭: 세 가지 모드 진입 링크', () => {
    renderApp('/quiz');
    expect(screen.getByRole('link', { name: /정전계/ })).toHaveAttribute('href', '/quiz/run?src=unit&subject=em&unit=%EC%A0%95%EC%A0%84%EA%B3%84');
    expect(screen.getByRole('link', { name: '전기자기학 랜덤 10문항' })).toHaveAttribute('href', '/quiz/run?src=subject&subject=em&n=10');
    expect(screen.getByRole('link', { name: /과목당 5문항/ })).toHaveAttribute('href', '/mock?n=5');
  });
});
```

Run: `npm test -- src/features/__tests__/quiz.test.tsx` → FAIL

- [ ] **Step 4: 컴포넌트 구현**

**`QuestionView.tsx`** — props `{ question: Question; selected: number | null; checked: boolean; onSelect(i: number): void; numberLabel: string }`.
- 상단 `numberLabel`(예: `1 / 3`)과 `<SubjectBadge>`, `<Stars>`.
- 문제 `<RichText as="p" text={stem}>`.
- `<div role="group" aria-label="보기">` 안에 보기 4개 `<button aria-pressed={selected===i} disabled={checked}>`: 앞에 `①②③④` 번호, 내용 `<RichText>`. `checked`이면 정답 보기 `.correct`, 선택한 오답 `.wrong` 클래스.

**`SolutionPanel.tsx`** — props `{ question: Question; chosen: number | null }`.
- 내부 상태 `shown`(처음 1). 결과 배너는 QuizRunPage가 그린다(여기서는 해설만).
- 도해: `question.visual ?? getConcept(question.conceptIds[0])?.visual`이 있으면 `<Visual spec override={question.steps[shown-1].highlight} />`.
- 단계 목록: `steps.slice(0, shown)`을 `<ol className="steps">`로, 각 항목 앞에 `<span className="step-no">단계 {i+1}</span>` + `<RichText>`. 현재 단계 `.current`.
- `shown < steps.length`이면 `<button>다음 단계</button>`와 `<button>전체 보기</button>`; 모두 보이면 `tip`이 있을 때 `<div className="tip">⚡ 빠른 풀이 <RichText text={tip}/></div>`.
- 관련 개념: `conceptIds`마다 `<Link to={'/concepts/'+id}>관련 개념: {title}</Link>`.
- 북마크 토글: `useProgress((s)=>s.progress.records[question.id]?.bookmarked)` → `<button aria-pressed>`{on ? '★ 북마크됨' : '☆ 북마크'}`</button>`, 클릭 시 `toggleBookmark(question.id)`.
- `question.id`가 바뀌면 `shown`을 1로 리셋(`key={question.id}`로 마운트).

**`QuizRunPage.tsx`**
- `const [params] = useSearchParams();`
- `const [list] = useState(() => buildQuestionList(params, { records: progressStore.getState().progress.records, now: Date.now(), rng: Math.random }));` — **세션 시작 시 한 번만** 구성.
- 상태: `index`, `selected`, `checked`, `results: boolean[]`, `finished`.
- 목록이 비면: `<h1>{list.title}</h1><p>풀 문제가 없어요</p><Link to={list.backTo}>돌아가기</Link>`.
- 확인 핸들러: `if (checked || selected === null) return;` → `correct = selected === q.answer` → `progressStore.getState().answer(q.id, correct)` → `setChecked(true)`, `setResults([...results, correct])`. (연타 방지: `checked` 가드 + 버튼은 `checked`이면 렌더하지 않음)
- 확인 후 배너: 정답이면 `정답입니다`, 아니면 `오답입니다 · 정답 {①②③④[answer]}`; 그 아래 `<SolutionPanel key={q.id} question={q} chosen={selected}/>`.
- 하단 버튼: 마지막이 아니면 `다음 문제`(index+1, selected/checked 리셋, 화면 맨 위로 스크롤), 마지막이면 `결과 보기` → `finished`.
- 결과: `<h1>{list.title}</h1>`, `{맞힌 수} / {전체} 정답`, 틀린 문제 목록(문제 첫 줄 + `<Link to={'/quiz/run?src=question&id='+id}>다시 풀기</Link>`), 버튼 `처음부터 다시`(상태 초기화, 같은 목록), `<Link to={list.backTo}>돌아가기</Link>`.

**`QuizSetupPage.tsx`** — `<h1>문제</h1>` 세 섹션:
1. `<h2>단원별 연습</h2>`: 과목 선택 세그먼트(`seg` 버튼 5개, 기본 em) → 선택 과목의 `unitsOfSubject`마다 `<Link to={`/quiz/run?src=unit&subject=${s}&unit=${encodeURIComponent(unit)}`}>{unit} <small>{n}문항</small></Link>`.
2. `<h2>과목 랜덤</h2>`: 과목마다 `<Link to={`/quiz/run?src=subject&subject=${id}&n=10`}>{name} 랜덤 10문항</Link>`.
3. `<h2>미니 모의고사</h2>`: `<Link to="/mock?n=5">과목당 5문항 (25문항 · 약 38분)</Link>`, `<Link to="/mock?n=10">과목당 10문항 (50문항 · 75분)</Link>`.

`theme.css` 추가: `.choices{display:grid;gap:8px;margin:12px 0}.choice{display:flex;gap:10px;align-items:flex-start;text-align:left;width:100%;min-height:48px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--text);font:inherit}.choice[aria-pressed='true']{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 30%,transparent)}.choice.correct{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,var(--surface))}.choice.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,var(--surface))}.result-banner{font-weight:700;padding:10px 12px;border-radius:10px}.result-banner.ok{color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,transparent)}.result-banner.bad{color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,transparent)}.steps{padding-left:0;list-style:none;display:grid;gap:8px}.steps li{padding:8px 10px;border-left:3px solid var(--line)}.steps li.current{border-color:var(--accent)}.step-no{display:block;font-size:.75rem;color:var(--muted)}.tip{background:color-mix(in srgb,var(--warn) 14%,var(--surface));border-radius:10px;padding:8px 12px}`

- [ ] **Step 5: 테스트 통과 확인**

Run: `npm test`
Expected: 전체 PASS (buildQuestionList 6, quiz 7 포함)

- [ ] **Step 6: Commit**

```
git add -A
git commit -m "feat: 문제 풀이 흐름과 단계별 도해 해설"
```

---

### Task 9: 미니 모의고사

**Files:**
- Replace: `src/features/mock/MockExamPage.tsx`
- Test: `src/features/__tests__/mock.test.tsx`

**Interfaces:**
- Consumes: `buildMockExam`, `scoreMock`, `timeLimitSec`, `failedSubjects`(Task 3), `mulberry32`, `progressStore.answer/addMockResult`(Task 4), `QuestionView`, `SolutionPanel`(Task 8), `getSubject`
- Produces: 경로 `/mock?n=5|10[&seed=정수]` — `seed`가 있으면 `mulberry32(seed)`로 출제(테스트·재현용), 없으면 `Math.random`. `n`은 1~10으로 제한, 기본 5.

- [ ] **Step 1: 테스트 작성**

`src/features/__tests__/mock.test.tsx`
```tsx
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { progressStore } from '../../store/progressStore';
import { allQuestions } from '../../content';
import { buildMockExam, timeLimitSec } from '../../lib/mockExam';
import { mulberry32 } from '../../lib/shuffle';

const exam = buildMockExam(allQuestions, 1, mulberry32(7));
const choice = (i: number) => within(screen.getByRole('group', { name: '보기' })).getAllByRole('button')[i];

describe('모의고사', () => {
  afterEach(() => vi.useRealTimers());

  it('시작 전 안내: 문항 수와 제한시간', () => {
    renderApp('/mock?n=1&seed=7');
    expect(screen.getByText(`${exam.length}문항 · 제한시간 ${Math.ceil(timeLimitSec(exam.length) / 60)}분`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '시작' })).toBeInTheDocument();
  });

  it('모두 맞히고 제출하면 합격, 기록 저장', async () => {
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    expect(screen.getByRole('timer')).toBeInTheDocument();
    for (let i = 0; i < exam.length; i++) {
      await userEvent.click(choice(exam[i].answer));
      if (i < exam.length - 1) await userEvent.click(screen.getByRole('button', { name: '다음' }));
    }
    await userEvent.click(screen.getByRole('button', { name: '제출' }));
    await userEvent.click(screen.getByRole('button', { name: '제출하기' }));
    expect(screen.getByText('합격')).toBeInTheDocument();
    expect(screen.getByText('평균 100점')).toBeInTheDocument();
    const p = progressStore.getState().progress;
    expect(p.mockHistory).toHaveLength(1);
    expect(p.records[exam[0].id].attempts).toBe(1);
  });

  it('안 푼 문제 수를 확인 단계에서 알려준다', async () => {
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await userEvent.click(screen.getByRole('button', { name: '제출' }));
    expect(screen.getByText(`안 푼 문제 ${exam.length}개`)).toBeInTheDocument();
  });

  it('시간이 다 되면 자동 제출(안 푼 문제는 오답, 기록은 남기지 않음)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await act(async () => { vi.advanceTimersByTime(timeLimitSec(exam.length) * 1000 + 1000); });
    expect(screen.getByText('불합격')).toBeInTheDocument();
    expect(screen.getByText('시간 종료로 자동 제출되었어요')).toBeInTheDocument();
    expect(progressStore.getState().progress.records[exam[0].id]).toBeUndefined();
    expect(progressStore.getState().progress.mockHistory).toHaveLength(1);
  });

  it('중간에 나가면 아무것도 저장하지 않는다', async () => {
    const { unmount } = renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await userEvent.click(choice(0));
    unmount();
    expect(progressStore.getState().progress.mockHistory).toHaveLength(0);
    expect(Object.keys(progressStore.getState().progress.records)).toHaveLength(0);
  });

  it('결과에서 문항을 누르면 해설', async () => {
    renderApp('/mock?n=1&seed=7');
    await userEvent.click(screen.getByRole('button', { name: '시작' }));
    await userEvent.click(screen.getByRole('button', { name: '제출' }));
    await userEvent.click(screen.getByRole('button', { name: '제출하기' }));
    await userEvent.click(screen.getByRole('button', { name: /^1번/ }));
    expect(screen.getByText('단계 1')).toBeInTheDocument();
  });
});
```

Run: `npm test -- src/features/__tests__/mock.test.tsx` → FAIL

- [ ] **Step 2: 구현**

**`MockExamPage.tsx`** — 단계 `'ready' | 'running' | 'result'`.
- 출제: `const [exam] = useState(() => buildMockExam(allQuestions, n, seed !== null ? mulberry32(seed) : Math.random))`, `limit = timeLimitSec(exam.length)`.
- **ready**: `<h1>미니 모의고사</h1>`, `{exam.length}문항 · 제한시간 {Math.ceil(limit/60)}분`, 규칙 안내(`과목별 40점 미만 과락 · 평균 60점 이상 합격 · 제출 전까지 정답은 보이지 않아요`), `<button>시작</button>`(→ `startedAt = Date.now()`, running).
- **running**:
  - 상단 `<div role="timer" aria-live="off">남은 시간 mm:ss</div>`; `useEffect`로 1초 `setInterval`, `remaining = limit - Math.floor((Date.now()-startedAt)/1000)`; `remaining <= 0`이면 `submit(true)`.
  - 문항 번호 그리드(`1`~`N` 버튼, 답한 문항은 `.answered`, 현재 `.current`) → 이동.
  - `<QuestionView question={exam[i]} selected={answers[id] ?? null} checked={false} onSelect=… numberLabel={`${i+1} / ${N}`}/>`.
  - `이전`·`다음` 버튼(경계에서 숨김), `제출` 버튼 → 확인 영역 표시: `안 푼 문제 {k}개`(k=0이면 `모든 문제를 풀었어요`) + `제출하기` + `계속 풀기`.
- **submit(timeUp)**: `result = scoreMock(exam, answers, { id: `mock-${startedAt}`, at: Date.now(), durationSec })` → `addMockResult(result)` → 답한 문항만 `answer(id, answers[id] === q.answer)` → result 단계, `timeUp`이면 `시간 종료로 자동 제출되었어요` 표시. 제출은 한 번만(ref 가드).
- **result**:
  - 큰 배지 `합격` / `불합격`, `평균 {average}점`, 과락 과목이 있으면 `과락: 전력공학` 식으로.
  - 과목별 표: 과목명 · `{correct}/{total}` · `{score}점` · 40 미만이면 `과락` 배지.
  - 문항 목록: 각 행 `<button>`{`${i+1}번 ${정답?'✓':'✗'} ${과목약칭}`}`</button>` → 펼치면 그 문항의 `QuestionView`(checked=true, selected=내 답) + `SolutionPanel`.
  - `<Link to="/quiz">문제 탭으로</Link>`, `<Link to="/stats">통계 보기</Link>`.
- 나가기(언마운트) 시 아무것도 저장하지 않는다(제출 전 상태는 컴포넌트 내부에만 있음).

`theme.css` 추가: `.timer{font-variant-numeric:tabular-nums;font-weight:700}.qgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:6px;margin:10px 0}.qgrid button{min-height:40px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--text)}.qgrid .answered{background:var(--surface-2)}.qgrid .current{border-color:var(--accent);border-width:2px}.verdict{font-size:2rem;font-weight:800}.verdict.pass{color:var(--ok)}.verdict.fail{color:var(--bad)}.badge-bad{color:#fff;background:var(--bad);border-radius:6px;padding:0 6px;font-size:.75rem}`

- [ ] **Step 3: 테스트 통과 확인**

Run: `npm test`
Expected: 전체 PASS (mock 6 포함)

- [ ] **Step 4: Commit**

```
git add -A
git commit -m "feat: 미니 모의고사(제한시간·과락 판정·결과 해설)"
```

---

### Task 10: 오답노트·통계

**Files:**
- Replace: `src/features/review/ReviewPage.tsx`, `src/features/stats/StatsPage.tsx`
- Test: `src/features/__tests__/review.test.tsx`, `src/features/__tests__/stats.test.tsx`

**Interfaces:**
- Consumes: `dueQuestionIds`·`wrongQuestionIds`·`bookmarkedQuestionIds`(Task 3), `formatDue`(Task 7), 통계 함수(Task 3), `AccuracyBar`, `SubjectBadge`, `RichText`, 콘텐츠 조회
- Produces: 화면만

- [ ] **Step 1: 테스트 작성**

`src/features/__tests__/review.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import { allQuestions } from '../../content';
import { DAY } from '../../lib/progress';

const [a, b, c] = allQuestions;
const now = Date.now();

describe('오답노트', () => {
  it('빈 상태', () => {
    const { container } = renderApp('/review');
    expect(screen.getByText('오늘 복습할 문제가 없어요')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|undefined/);
  });

  it('탭별 개수와 목록, 없는 문항 ID는 무시', async () => {
    renderApp('/review', {
      records: {
        [a.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: now - 1 } },
        [b.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 1, dueAt: now + 3 * DAY } },
        [c.id]: { attempts: 1, correct: 1, lastResult: 'correct', lastAt: 0, bookmarked: true, bookmarkAt: 1 },
        'zz-q99': { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: 0 } },
      },
    });
    expect(screen.getByRole('button', { name: '오늘 복습 (1)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '오답 전체 (2)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '북마크 (1)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '모두 풀기' })).toHaveAttribute('href', '/quiz/run?src=review');
    await userEvent.click(screen.getByRole('button', { name: '오답 전체 (2)' }));
    expect(screen.getByText('3일 후')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '모두 풀기' })).toHaveAttribute('href', '/quiz/run?src=wrong');
    await userEvent.click(screen.getByRole('button', { name: '북마크 (1)' }));
    expect(screen.getAllByRole('link', { name: '풀기' })[0]).toHaveAttribute('href', `/quiz/run?src=question&id=${c.id}`);
  });
});
```

`src/features/__tests__/stats.test.tsx`
```tsx
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { allQuestions } from '../../content';

describe('통계', () => {
  it('빈 상태: 안내, NaN 없음', () => {
    const { container } = renderApp('/stats');
    expect(screen.getByText(`푼 문제 0 / ${allQuestions.length}`)).toBeInTheDocument();
    expect(screen.getByText('2문제 이상 푼 단원이 생기면 취약 단원을 보여드려요')).toBeInTheDocument();
    expect(screen.getByText('아직 모의고사 기록이 없어요')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('정답률·취약 단원·모의고사 기록', () => {
    const [q1, q2] = allQuestions;
    renderApp('/stats', {
      records: {
        [q1.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0 },
        [q2.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0 },
        'zz-q99': { attempts: 3, correct: 3, lastResult: 'correct', lastAt: 0 },
      },
      mockHistory: [{ id: 'm1', at: new Date(2026, 11, 1).getTime(), perSubject: [], average: 72.5, passed: true, durationSec: 600 }],
    });
    expect(screen.getByText(`푼 문제 2 / ${allQuestions.length}`)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '취약 단원 Top 3' })).toBeInTheDocument();
    expect(screen.getByText(/72\.5점/)).toBeInTheDocument();
    expect(screen.getByText('합격')).toBeInTheDocument();
  });
});
```
(두 번째 테스트의 `q1`, `q2`는 시드 콘텐츠에서 같은 단원(`정전계`)이므로 취약 단원 1개가 생긴다.)

Run: `npm test -- src/features/__tests__/review.test.tsx src/features/__tests__/stats.test.tsx` → FAIL

- [ ] **Step 2: 구현**

**`ReviewPage.tsx`**
- `records = useProgress((s) => s.progress.records)`, `now`는 마운트 시 `Date.now()` 고정.
- `useMemo`로 세 목록 계산 후 `getQuestion`으로 필터(없는 ID 제외): `due`, `wrong`, `bookmarks`.
- 탭: `seg` 버튼 3개 `오늘 복습 ({n})` / `오답 전체 ({n})` / `북마크 ({n})`, 기본 `오늘 복습`.
- 목록 위 `<Link className="btn primary" to={'/quiz/run?src=' + (review|wrong|bookmark)}>모두 풀기</Link>`(목록이 비면 숨김).
- 항목 카드: `<SubjectBadge>` · 단원 · (오답 탭이면 `formatDue(review.dueAt, now)`) / 문제 `<RichText>`(CSS 2줄 말줄임 `.clamp2`) / `<Link to={'/quiz/run?src=question&id='+id}>풀기</Link>`.
- 빈 상태: `오늘 복습할 문제가 없어요` / `틀린 문제가 없어요` / `북마크한 문제가 없어요`.
- 상단 안내 한 줄: `틀린 문제는 1일 → 3일 뒤에 다시 나오고, 연속 2번 맞히면 졸업해요.`

**`StatsPage.tsx`**
- 요약 카드: `푼 문제 {attempted} / {total}`(`accuracyFor(allQuestions ids)`의 attempted), 진도 막대(`progressRatio`), 전체 정답률(시도 0이면 `미응시`).
- `<h2>과목별 정답률</h2>`: `AccuracyBar` 5개.
- `<h2>취약 단원 Top 3</h2>`: `weakUnits(allConcepts, allQuestions, records)` → 항목 `<SubjectBadge> 단원 · {pct}% ({correct}/{attempted})` + `<Link to={`/quiz/run?src=unit&subject=${s}&unit=${encodeURIComponent(unit)}`}>연습</Link>`; 비면 `2문제 이상 푼 단원이 생기면 취약 단원을 보여드려요`.
- `<h2>단원별 정답률</h2>`: 과목마다 `<details><summary>{과목명}</summary>` 안에 `unitAccuracies` 해당 과목 단원들의 `AccuracyBar`(label=단원, marks 없음).
- `<h2>모의고사 기록</h2>`: 최신순 행 `{YYYY.MM.DD} · 평균 {average}점 · 합격/불합격 · {Math.round(durationSec/60)}분`; 비면 `아직 모의고사 기록이 없어요`.

`theme.css` 추가: `.clamp2{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}`, `details summary{cursor:pointer;padding:6px 0;font-weight:600}`.

- [ ] **Step 3: 테스트 통과 확인**

Run: `npm test`
Expected: 전체 PASS (review 2, stats 2 포함)

- [ ] **Step 4: 화면 전체 흐름 눈으로 확인**

`npm run dev` → 홈 → 과목 → 개념 카드 → 문제 풀기 → 해설 단계 → 오답노트 → 통계 → 모의고사(과목당 5문항)까지 375px 폭과 데스크톱 폭에서 조작. 가로 스크롤·겹침이 있으면 수정.

- [ ] **Step 5: Commit**

```
git add -A
git commit -m "feat: 오답노트·통계 화면"
```
