# 08 · 넓은 화면 (Task 26) — 2026-12-24 사용자 요청으로 추가

사용자가 폴드에서 쓸 화면을 물었고, 그림 시안을 본 뒤 "시안대로 넣어줘"라고 했다. 접었을 때는 지금처럼 한 줄, 펼쳤을 때는 접히는 선을 기준으로 두 쪽이다. 화면별 배치는 설계 문서 3장의 "넓은 화면"을 따른다.

공통 제약은 `00-overview.md`의 Global Constraints를 따른다.

---

### Task 26: 폴드·태블릿·PC의 두 쪽 화면

**Files:**
- Create: `src/lib/useWide.ts`
- Create(Test): `src/test/fakeWide.ts`, `src/lib/__tests__/useWide.test.tsx`, `src/features/__tests__/wide.test.tsx`
- Modify: `src/theme.css`, `src/features/quiz/QuizRunPage.tsx`, `SolutionPanel.tsx`, `QuizSetupPage.tsx`, `src/features/mock/MockExamPage.tsx`, `src/features/concept/ConceptPage.tsx`, `src/features/home/HomePage.tsx`, `src/features/stats/StatsPage.tsx`, `src/features/subjects/SubjectsPage.tsx`, `SubjectDetailPage.tsx`, `src/features/review/ReviewPage.tsx`
- Modify(Test): `src/test/setup.ts`, `src/features/__tests__/mock.test.tsx`

**Interfaces:**
- Consumes: `keepState`(뒤로 돌아온 화면 되살리기), `ConceptVisual`, `Visual`
- Produces: `WIDE`(미디어 조건), `useWide(): boolean`. CSS 클래스 `.two`(두 쪽), `.pane`(한쪽에 묶이는 덩어리, 좁은 화면에서는 `display: contents`), `.ask`(왼쪽에 붙어 있고 넘치면 혼자 구르는 문제 칸), `.cards`(카드 두 칸)

**정한 것**
- 나누는 폭은 640px. 접은 폴드(344px)와 세로로 든 휴대폰은 그 아래, 펼친 폴드는 안쪽 화면의 표시 크기 설정에 따라 670~830px라 그 위다.
- 해설 쪽을 따로 구르는 칸으로 만들지 않고 페이지가 구르게 한다. 그래야 뒤로 돌아왔을 때 브라우저가 보던 자리를 되살린다. 문제 칸과 개념 그림은 `position: sticky`로 붙여 둔다.
- 좁은 화면의 배치는 바꾸지 않는다. 더해지는 것은 해설을 넘기는 동안 그림이 위에 붙는 것뿐이다. 낮은 화면(높이 620px 미만)에서는 글을 가리므로 붙이지 않는다.
- 대부분 CSS로 나눈다. 폭을 코드로 알아야 하는 곳은 둘뿐이다: 번호판을 펴 둘지(`<details open>`), 접거나 펼쳤을 때 보던 단계를 다시 보이게 할지.
- 반쯤 접은 자세(`device-posture`)는 다루지 않는다.

이 Task의 코드는 복사본에서 모두 돌려 보았다(전체 시험, 타입 검사, 실제 브라우저에서 84문항과 개념 35개를 10가지 크기로 열어 넘침 확인). 같은 코드가 작업 폴더의 `task-26.patch`에 있다. 저장소 루트에서 시험 파일만 먼저 적용해 실패를 보고, 나머지를 적용해 통과를 본다.
```bash
PATCH=.superpowers/sdd/00-overview/task-26.patch
git apply --check $PATCH                              # 걸리면 여기서 멈추고 보고한다
git apply --include='src/test/*' --include='*__tests__*' $PATCH
npx vitest run src/lib/__tests__/useWide.test.tsx src/features/__tests__/wide.test.tsx   # 실패를 확인
git apply --exclude='src/test/*' --exclude='*__tests__*' $PATCH
```
적용한 뒤 `git diff`를 처음부터 끝까지 읽으며 아래 Step과 견준다. 아래와 다른 곳이나 틀린 곳이 있으면 고치지 말고 보고한다.

- [ ] **Step 1: 시험**

`src/test/fakeWide.ts`: jsdom의 창은 늘 1024px이라 두 쪽 화면이다. `matchMedia`를 바꿔치기해 폭을 흉내 내고 `set()`으로 접거나 펼친다. `src/test/setup.ts`가 시험마다 되돌린다(`vi.unstubAllGlobals()`). 좁은 화면을 전제로 한 번호판 시험(`mock.test.tsx`)에는 `fakeWide(false)`를 넣는다.

| 시험 | 보는 것 |
|---|---|
| `useWide.test.tsx` | 접거나 펼치면 따라 바뀌고 화면을 떠나면 듣지 않는다. `WIDE`가 `theme.css`의 `@media` 조건과 같다 |
| `wide.test.tsx` 두 쪽 화면 | 번호판을 펴 두고 다른 문항으로 가도 펴 둔다. 접거나 펼쳐도 문항과 고른 답이 그대로다. 확인하기 전에는 안내, 뒤에는 해설. 다음 문제로 가면 문제 칸도 맨 위 |
| `wide.test.tsx` 화면 안으로 데려오기 | 확인하면 채점 결과, 다음 단계면 새로 편 단계, 전체 보기면 새로 편 첫 단계, 접거나 펼치면 보던 단계 |
| `wide.test.tsx` 읽는 순서 | 문서 순서가 문제 → 채점 결과 → 해설 → 버튼, 요약 → 공식 → 그림 → 시험 포인트 → 버튼이다(화면 낭독기와 좁은 화면이 따르는 순서) |

- [ ] **Step 2: 폭**

`src/lib/useWide.ts`:
```ts
import { useSyncExternalStore } from 'react';

/** 두 쪽으로 나눠 보여 주는 화면 폭(폴드를 펼친 화면, 태블릿, PC). theme.css 의 조건과 같아야 한다. */
export const WIDE = '(min-width: 640px)';

const query = () => window.matchMedia(WIDE);

function subscribe(onChange: () => void): () => void {
  const q = query();
  q.addEventListener('change', onChange);
  return () => q.removeEventListener('change', onChange);
}

/** 지금 화면이 두 쪽인가. 접거나 펼치면 다시 그린다. */
export const useWide = () => useSyncExternalStore(subscribe, () => query().matches);
```

- [ ] **Step 3: 화면**

- 문제 풀이: `section.page.two.quiz` 안에 `div.pane.ask`(문제와 채점 결과, 문항이 바뀌면 새로 만든다), 해설 또는 `p.pane-hint`, `.sticky-cta`. 확인을 누르면 `flushSync`로 바로 그린 뒤 채점 결과를 `scrollIntoView({ block: 'nearest' })`로 데려온다.
- 해설(`SolutionPanel`): 새로 편 단계, 또는 폭이 바뀌었을 때 보던 단계를 데려온다. 처음 그릴 때(뒤로 돌아왔을 때도)는 옮기지 않는다.
- 모의고사: 문제 쪽을 `div.pane`으로 묶고 `<details open={wide}>`. 결과는 문항 단추를 여러 칸으로 놓고, 연 문항을 그 줄 아래에 `div.two`로 펼친다.
- 개념 카드: 글 두 덩어리를 `div.pane`으로 묶고 그림은 그 사이에 그대로 둔다.
- 홈, 통계, 문제 탭은 `.two`와 `.pane`, 과목 목록·과목·오답노트는 `.cards`.

- [ ] **Step 4: 모양**

`theme.css` 끝에 더한다. 그림 붙이기(`@media (min-height: 620px)`), 두 쪽(`@media (min-width: 640px)`), 가로로 든 휴대폰(`@media (min-width: 640px) and (max-height: 480px)`). 콘텐츠 폭은 860px에서 1120px로 넓힌다. 반쪽 폭에서 가장 긴 공식과 네 칸 표가 넘치지 않게 여백과 공식 크기를 조금 줄인다.

- [ ] **Step 5: 확인**

`npx vitest run`, `npx tsc --noEmit -p .`, `npm run build:embed` 통과. 브라우저에서 344×882, 360×640, 690×829, 829×690, 1280×800, 740×360 크기로 문제 풀이, 개념 카드, 모의고사, 결과를 열어 본다: 옆으로 넘치지 않고, 해설을 넘기는 동안 그림이 보이고, 풀던 중에 폭을 바꿔도 답과 단계가 남고, 뒤로 가면 보던 자리다.

- [ ] **Step 6: Commit**
```bash
git add src
git commit -m "feat: 폴드·태블릿·PC에서 문제와 해설을 두 쪽으로 보여 주기"
```

- [ ] **Step 7: 최종 수정의 재검토에서 나온 작은 지적**

같은 작업 폴더의 `task-26-minor.patch`에 있다. 앞 커밋 뒤에 같은 방식(시험 먼저)으로 적용하고 따로 커밋한다.

| 곳 | 문제 | 고친 것 |
|---|---|---|
| `src/store/claudeSync.ts` | 저장하는 사이에 다른 기기가 같은 문항을 덮어쓴 문서를 먼저 들으면, 저장이 끝난 뒤 그 소식을 지워 "동기화됨"인데 서버에는 옛 기록이 남는다 | 저장하는 동안 들은 문서가 있으면 그것을 서버의 기록으로 둔다. 빠진 기록은 곧바로 다시 보낸다 |
| `src/visuals/ElectricField.tsx` | 전하 1 : 4의 전기력선이 6 : 26이다. 부호가 다른 두 전하 그림은 −Q₂ 바깥쪽이 비어 있다 | 작은 쪽의 배수로 6 : 24. 화면 밖으로 나갔다 돌아오는 선도 그린다. 선은 전하의 이름에 닿기 전에 멈춘다 |
| `src/pwa.ts`, `src/lib/keepState.ts`, `src/main.tsx` | 해설에서 관련 개념을 보는 동안 새 버전이 오면 새로고침되어 풀던 문제로 돌아갈 수 없다 | 되살릴 화면이 있으면 미루고 다음에 앱을 열 때 적용한다 |

```bash
git add src
git commit -m "fix: 동기화 표시, 점전하 그림의 전기력선, 새 버전 적용 시점"
```

### Task 27: 두 번 누르기

폴드 화면 검토에서 남은 작은 지적이다. 한 자리를 빠르게 두 번 누르면 둘째 누름이 새로 나타난 다른 단추에 떨어진다. Task 26에서는 새 단추를 0.5초 동안 잠그는 애니메이션(`.settle`)으로 막았는데, 느린 기기에서는 해설을 그리는 사이에 그 시간이 다 지나가고, 아래 자리는 막지 못한다.

| 자리 | 일어나는 일 |
|---|---|
| 문제 풀이의 확인 | 느린 기기에서 해설을 건너뛰고 다음 문제로 간다 |
| 모의고사의 시작 | 1번 문제의 답이 저절로 골라지고, 그대로 두면 풀이 기록에 남는다 |
| 모의고사 1번 문제의 다음 | 새로 나타난 이전이 눌려 되돌아온다 |
| 모의고사 결과에서 펼친 해설의 다음 단계 | 관련 개념으로 넘어가거나 북마크가 켜진다 |

**Files:**
- Create: `src/lib/secondPress.ts`, `src/lib/__tests__/secondPress.test.tsx`
- Modify: `src/main.tsx`, `src/theme.css`, `src/features/quiz/QuizRunPage.tsx`, `src/features/mock/MockExamPage.tsx`, `src/visuals/ElectricField.tsx`(설명 글만)
- Delete: `src/features/__tests__/settle.test.tsx`

**Interfaces:**
- Produces: `ignoreSecondPress(target: Window): void` — 창에 듣는 귀를 하나 달아, 단추(`button, a, summary`)를 누른 지 0.5초 안에 30px 안쪽의 **다른** 단추로 들어온 누름을 버린다. 시각은 `event.timeStamp`(손가락이 닿은 때)로 잰다. 같은 단추를 잇따라 누르기, 키보드(`detail === 0`), 글을 누른 다음의 누름은 막지 않는다.

- [ ] **Step 1: 시험 먼저** — 같은 작업 폴더의 `task-27.patch`에서 시험 파일만 먼저 옮기고 실패를 확인한다.
- [ ] **Step 2: 구현** — 나머지를 그대로 옮긴다. `.settle`과 그 시험은 없앤다. 같은 자리에서 바뀌는 단추의 `key`는 그대로 둔다(다른 단추로 갔다는 것을 요소로 알아본다).
- [ ] **Step 3: 확인** — `npx vitest run`, `npx tsc --noEmit -p .`, `npm run build`, `npm run build:embed` 통과.
- [ ] **Step 4: Commit**
```bash
git add -A src
git commit -m "fix: 두 번 누르면 새로 나타난 단추까지 눌리던 것"
```

### Task 28: 쉬지 않고 두드리는 사람

Task 27의 검토에서 남은 것이다. 버린 누름마다 0.5초를 다시 세므로, 답을 아는 사람이 다음 문제 자리를 0.2~0.45초마다 계속 두드리면 끝까지 아무 반응이 없다. 받아 준 누름에서 1초가 지나면 다시 받는다. 규칙 셋(키보드, 셋째 누름, 사이에 낀 글)은 지금 코드가 맞지만 지워도 시험이 통과하므로, 시험이 잡게 한다.

**Files:**
- Modify: `src/lib/secondPress.ts`
- Test: `src/lib/__tests__/secondPress.test.tsx`

**Interfaces:**
- `ignoreSecondPress(target: Window): void` 그대로다.

- [ ] **Step 1: 시험 먼저** — `src/lib/__tests__/secondPress.test.tsx`의 `describe('두 번 누르기', …)` 안에서 넷을 고친다.

첫 시험의 가운데에 한 줄을 넣는다(셋째 누름도 같은 새 단추에 떨어질 수 있다).

```tsx
    expect(press(inner, 1300, [110, 95])).toBe(false);
    expect(press(b, 1450)).toBe(false);
    expect(press(link, 1600)).toBe(false); // 링크는 옮겨 가지도 않는다
```

`0.5초가 지났거나 30px 넘게 떨어졌으면 받는다` 다음에 새 시험을 넣는다.

```tsx
  it('쉬지 않고 두드려도 받아 준 누름에서 1초가 지나면 다시 받는다', () => {
    const { a, b, got } = body();
    press(a, 1000);
    for (const at of [1300, 1600, 1900]) expect(press(b, at)).toBe(false);
    expect(press(b, 2100)).toBe(true);
    expect(got).toEqual(['가', '나']);
  });
```

`단추를 살짝 비켜 누른 뒤 곧바로 다시 누른 것은 받는다`를 아래로 바꾼다(단추 사이에 글을 눌러야 규칙이 드러난다).

```tsx
  it('단추를 살짝 비켜 누른 뒤 곧바로 다시 누른 것은 받는다', () => {
    const { p, a, b, got } = body();
    press(p, 1000); press(a, 1200); press(p, 1300); press(b, 1400);
    expect(got).toEqual(['가', '나']);
  });
```

`키보드로 누른 것은 막지 않는다`를 아래로 바꾼다(키보드로 누르면 자리가 늘 0, 0이다).

```tsx
  it('키보드로 누른 것은 막지 않는다', () => {
    const { a, b, got } = body();
    press(a, 1000, [0, 0], 0); press(b, 1100, [0, 0], 0);
    expect(got).toEqual(['가', '나']);
  });
```

Run: `npx vitest run src/lib/__tests__/secondPress.test.tsx` — 새 시험 하나만 실패한다(2100에 누른 것이 버려진다). 나머지는 지금 코드로도 통과한다.

- [ ] **Step 2: 구현** — `src/lib/secondPress.ts`를 아래로 바꾼다.

```ts
const SOON = 500; // ms, 바로 앞의 누름에서
const LONG = 1000; // ms, 받아 준 누름에서
const NEAR = 30; // px

/**
 * 한 자리를 빠르게 두 번 누르면 첫 누름만 받는다. 첫 누름으로 화면이 바뀌어 그 자리에 새 단추가 들어서면,
 * 둘째 누름이 그것까지 눌러 해설을 건너뛰거나 고르지 않은 답을 적기 때문이다. 같은 단추를 잇따라 누르는 것은 모두 받는다.
 * 쉬지 않고 두드리는 사람을 끝없이 막지 않도록, 받아 준 누름에서 1초가 지나면 다시 받는다.
 * 시각은 손가락이 닿은 때(timeStamp)로 재서, 새 화면을 늦게 그리는 기기에서도 맞다.
 */
export function ignoreSecondPress(target: Window): void {
  /** taken: 마지막으로 받아 준 때, at x y: 마지막으로 누른 때와 자리(버린 것도), on: 받아 준 단추 */
  let last: { taken: number; at: number; x: number; y: number; on: Element } | undefined;
  target.addEventListener('click', (e) => {
    if (e.detail === 0) return; // 키보드로 누른 것
    const on = (e.target as Element).closest('button, a, summary');
    const { timeStamp: at, clientX: x, clientY: y } = e;
    if (last && on && on !== last.on && at - last.at < SOON && at - last.taken < LONG && Math.hypot(x - last.x, y - last.y) < NEAR) {
      e.preventDefault();
      e.stopPropagation();
      last = { ...last, at, x, y };
    } else last = on ? { taken: at, at, x, y, on } : undefined;
  }, { capture: true });
}
```

- [ ] **Step 3: 규칙을 지워 본다** — 셋을 하나씩 지우고 시험이 잡는지 본 뒤 되돌린다: `if (e.detail === 0) return;`을 뺀다, `last = { ...last, at, x, y }`를 `last = { ...last, at, x, y, on }`으로 바꾼다, `else last = on ? … : undefined`를 `else if (on) last = …`로 바꾼다. 셋 다 이 파일의 시험이 하나 넘게 실패해야 한다.
- [ ] **Step 4: 확인** — `npx vitest run`(`--shard=1/3`처럼 셋으로 나누어 함께), `npx tsc --noEmit -p .` 통과.
- [ ] **Step 5: Commit** `fix: 쉬지 않고 두드리면 끝까지 반응이 없던 것`
