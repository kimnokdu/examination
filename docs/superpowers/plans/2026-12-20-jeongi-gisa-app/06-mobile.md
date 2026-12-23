# 06 · 휴대폰 앱 (Task 17–18) — 2026-12-21 사용자 요청으로 추가

사용자 결정(2026-12-21): 안드로이드 폰 · 홈 화면 앱(PWA)과 설치 파일(APK) 둘 다 · Claude 아티팩트(폰·PC 동기화)도 함께 유지 · 호스팅은 GitHub Pages(계정 kimnokdu, 새 **공개** 저장소) · APK는 GitHub Actions에서 자동 빌드해 Releases에 게시.

공통 제약은 `00-overview.md`의 Global Constraints를 따른다. 아티팩트 밖(PWA·APK)에서는 `window.claude`가 없으므로 기록은 기기 저장(동기화 배지 "기기에만 저장")이고, 이는 설계대로의 폴백이다.

- 저장소 이름: `jeongi-gisa-dohae` → 주소 `https://kimnokdu.github.io/jeongi-gisa-dohae/`
- APK 고정 주소: `https://github.com/kimnokdu/jeongi-gisa-dohae/releases/latest/download/dohae.apk`
- 이 PC에는 Java·Android SDK가 없다. 설치하지 않는다. APK 빌드는 GitHub에서만 한다.
- 워크플로 파일은 만들고 커밋만 한다. 저장소 생성·푸시·Pages 설정은 컨트롤러가 사용자 확인을 받은 뒤 한다.

2026-12-22 개정: 도구 버전(액션 v5~v8, Capacitor 9, JDK 21), `embed` 빌드 사용, 뒤로 가기 처리, 에뮬레이터 확인 단계를 반영했다.

### Task 17: 기록 보호·PNG 아이콘·매니페스트·Pages 배포 워크플로·README

**Files:**
- Create: `scripts/make-icons.mjs`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`, `.github/workflows/pages.yml`, `README.md`, `.gitattributes`
- Create(Step 0): `src/store/otherWindows.ts`, `src/store/__tests__/otherWindows.test.ts`, `src/lib/useNow.ts`
- Modify: `src/main.tsx`, `src/pwa.ts`, `src/pwa.test.ts`, `src/features/mock/MockExamPage.tsx`, `src/features/__tests__/mock.test.tsx`, `src/features/home/HomePage.tsx`, `src/features/review/ReviewPage.tsx`, `src/features/quiz/QuizRunPage.tsx`, `src/features/__tests__/home.test.tsx`, `review.test.tsx`, `quiz.fixes.test.tsx`(Step 0), `vite.config.ts`(매니페스트 아이콘), `package.json`(스크립트 `icons`, devDependency `sharp`), `package-lock.json`

**Interfaces:**
- Consumes: Task 16의 `npm run build`(→ `dist/`), `public/icon.svg`(배경 `#1d2bd8`)
- Produces: `npm run icons`, `public/icons/*.png`, `.github/workflows/pages.yml`. Task 18이 `scripts/make-icons.mjs`를 확장한다.

- [ ] **Step 0: 같은 휴대폰에서 창을 두 개 열어도 기록이 사라지지 않게**

설치한 앱과 Chrome 탭은 저장소 하나를 함께 쓴다. 지금은 나중에 저장한 창이 먼저 저장한 창의 기록을 덮어쓴다(두 스토어로 재현해 확인함). 테스트를 먼저 쓰고, 고치기 전에는 실패하는지 본다. 아래 코드는 복사본에서 돌려 확인했다.

`src/store/__tests__/otherWindows.test.ts`
```ts
import { afterEach, describe, it, expect, vi } from 'vitest';
import { STORAGE_KEY } from '../localBackend';
import { followOtherWindows } from '../otherWindows';
import { createProgressStore } from '../progressStore';

let clock = 1_700_000_000_000;
const openWindow = () => createProgressStore({ storage: localStorage, now: () => (clock += 1000) });
const savedIds = () => Object.keys(JSON.parse(localStorage.getItem(STORAGE_KEY)!).records).sort();
/** 한 창이 저장하면 브라우저가 다른 창에 보내는 알림 */
const notify = (key: string) => window.dispatchEvent(new StorageEvent('storage', { key }));
const show = (state: DocumentVisibilityState) => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange'));
};

describe('같은 기기의 다른 창', () => {
  let stop = () => {};
  afterEach(() => { stop(); vi.restoreAllMocks(); });

  it('다른 창이 저장한 기록을 합치고, 그 뒤에 저장해도 지우지 않는다', () => {
    const app = openWindow();
    const tab = openWindow();
    stop = followOtherWindows(app, localStorage);
    tab.getState().answer('q1', true);
    notify(STORAGE_KEY);
    app.getState().answer('q2', false);
    expect(savedIds()).toEqual(['q1', 'q2']);
  });

  it('숨어 있던 창은 다시 보일 때 합친다', () => {
    const app = openWindow();
    const tab = openWindow();
    stop = followOtherWindows(app, localStorage);
    show('hidden');
    tab.getState().answer('q1', true);
    expect(app.getState().progress.records.q1).toBeUndefined();
    show('visible');
    expect(app.getState().progress.records.q1.correct).toBe(1);
  });

  it('바뀐 것이 없거나 다른 키의 알림이면 상태를 그대로 둔다', () => {
    const app = openWindow();
    stop = followOtherWindows(app, localStorage);
    app.getState().answer('q1', true);
    const before = app.getState().progress;
    notify(STORAGE_KEY);
    openWindow().getState().answer('q2', true);
    notify('jg-mock-run-v1');
    expect(app.getState().progress).toBe(before);
  });

  it('저장된 기록이 깨졌거나 저장소가 없으면 이 창의 기록을 지킨다', () => {
    const app = openWindow();
    stop = followOtherWindows(app, localStorage);
    app.getState().answer('q1', true);
    const before = app.getState().progress;
    localStorage.setItem(STORAGE_KEY, '{');
    notify(STORAGE_KEY);
    expect(app.getState().progress).toBe(before);
    expect(() => followOtherWindows(app, null)()).not.toThrow();
  });
});
```

`src/store/otherWindows.ts`
```ts
import { mergeProgress, sameProgress } from '../lib/merge';
import { loadLocal, STORAGE_KEY } from './localBackend';
import type { ProgressStoreApi } from './progressStore';

/**
 * 같은 기기에서 창을 여러 개 열면(설치한 앱과 Chrome 탭) 저장소 하나를 함께 쓴다.
 * 다른 창이 저장했을 때와 이 창이 다시 보일 때 저장된 기록을 합쳐서, 나중에 저장한 창이 앞선 기록을 덮어쓰지 않게 한다.
 */
export function followOtherWindows(store: ProgressStoreApi, storage: Storage | null): () => void {
  if (!storage) return () => {};
  const pull = () => {
    const { progress: saved, status } = loadLocal(storage);
    if (status !== 'ok') return;
    const mine = store.getState().progress;
    const merged = mergeProgress(mine, saved);
    if (!sameProgress(merged, mine)) store.getState().replaceProgress(merged);
  };
  const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) pull(); };
  const onVisible = () => { if (document.visibilityState === 'visible') pull(); };
  window.addEventListener('storage', onStorage);
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    window.removeEventListener('storage', onStorage);
    document.removeEventListener('visibilitychange', onVisible);
  };
}
```

`src/main.tsx`: `startClaudeSync(...)` 바로 다음 줄에 `followOtherWindows(progressStore, getStorage());`(`getStorage`는 `./store/localBackend`), 서비스 워커를 등록하는 `if` 안 첫 줄에 `keepRecords(window);`.

`src/pwa.ts`에 추가:
```ts
/** 홈 화면에 설치한 앱이면, 저장 공간이 모자랄 때도 학습 기록을 지우지 말아 달라고 브라우저에 부탁한다. */
export function keepRecords(win: Window): void {
  if (!win.matchMedia?.('(display-mode: standalone)').matches) return;
  win.navigator.storage?.persist?.().catch(() => {});
}
```
`src/pwa.test.ts`에 추가(import에 `keepRecords` 추가):
```ts
describe('keepRecords', () => {
  const open = (installed: boolean, storage?: object) =>
    ({ matchMedia: () => ({ matches: installed }), navigator: { storage } }) as unknown as Window;
  it('홈 화면에 설치한 앱에서만 기록 보존을 부탁한다', () => {
    const persist = vi.fn(() => Promise.resolve(true));
    keepRecords(open(false, { persist }));
    expect(persist).not.toHaveBeenCalled();
    keepRecords(open(true, { persist }));
    expect(persist).toHaveBeenCalledTimes(1);
  });
  it('지원하지 않거나 거절해도 앱은 그대로 돈다', async () => {
    expect(() => keepRecords(open(true))).not.toThrow();
    keepRecords(open(true, { persist: () => Promise.reject(new TypeError('거절')) }));
    await Promise.resolve();
  });
});
```

`src/features/mock/MockExamPage.tsx`: 두 창에서 같은 모의고사를 두 번 제출하지 않게 한다. **(검토 뒤 바뀜: 아래 `submit`·`resume`과 테스트 "두 창에서 같은 시험을 제출해도 …"는 커밋 e5e856a의 코드로 바꿨다. 오래된 창의 타이머가 먼저 끝나면 옛 답이 결과로 남았기 때문이다. 이제 창은 제출하기 전, 다른 창이 저장했을 때, 다시 보일 때 저장된 시험의 답을 합치고, 다른 창에서 끝났으면 처음 화면으로 돌아간다. 숨은 창은 시간이 끝나도 제출하지 않는다.)**
- 파일 위쪽에 `const known = (id: string) => getQuestion(id) !== undefined;`를 두고 저장된 시험을 읽는 두 곳에서 쓴다. `saved`는 바꿀 수 있는 상태로(`const [saved, setSaved] = useState(() => loadMockRun(storage, known));`), 그 아래에 `const [gone, setGone] = useState(false);`.
- `resume`은 인자를 받지 않고, 누를 때 다시 읽는다:
```tsx
  /** 그사이 다른 창에서 더 풀었거나 제출했을 수 있으니 누를 때 다시 읽는다. */
  const resume = () => {
    const run = loadMockRun(storage, known);
    setSaved(run);
    if (!run) { setGone(true); return; }
    // … 나머지는 그대로
```
- 시작 화면의 "풀던 모의고사가 있어요" 카드 앞에 `{gone && <p role="status">다른 창에서 이미 끝난 시험이에요</p>}`.
- `submit`에서 기록하는 부분:
```tsx
      // 다른 창에서 이미 제출한 시험이면 결과만 보여 주고 다시 기록하지 않는다.
      if (!store.progress.mockHistory.some((m) => m.id === r.id)) {
        store.addMockResult(r);
        for (const q of exam) {
          const a = current[q.id];
          if (a !== undefined) store.answer(q.id, a === q.answer);
        }
      }
```
`src/features/__tests__/mock.test.tsx`의 "모의고사 이어 풀기"에 추가:
```tsx
  it('다른 창에서 이미 제출한 시험은 이어 풀 수 없다', async () => {
    const first = renderApp('/mock?n=1&seed=7');
    await press('시작');
    first.unmount();
    renderApp('/mock?n=1&seed=7');
    localStorage.removeItem(MOCK_RUN_KEY); // 다른 창이 제출하면서 지웠다
    await press('이어서 풀기');
    expect(screen.getByText('다른 창에서 이미 끝난 시험이에요')).toHaveAttribute('role', 'status');
    expect(screen.queryByText('풀던 모의고사가 있어요')).toBeNull();
    expect(screen.getByRole('button', { name: '시작' })).toHaveClass('primary');
  });

  it('두 창에서 같은 시험을 제출해도 기록은 한 번만 남는다', async () => {
    const startedAt = Date.now() - 1000;
    localStorage.setItem(MOCK_RUN_KEY, JSON.stringify({ v: 1, ids: exam.map((q) => q.id), startedAt, index: 0, answers: { [exam[0].id]: exam[0].answer } }));
    renderApp('/mock?n=1&seed=7');
    await press('이어서 풀기');
    // 그사이 다른 창이 제출한 결과가 이 창에 합쳐졌다
    act(() => progressStore.getState().addMockResult({ id: `mock-${startedAt}`, at: startedAt, perSubject: [], average: 20, passed: false, durationSec: 1 }));
    await press('제출');
    await press('제출하기');
    expect(screen.getByRole('heading', { name: '미니 모의고사 결과' })).toBeInTheDocument();
    const p = progressStore.getState().progress;
    expect(p.mockHistory.map((m) => m.average)).toEqual([20]);
    expect(p.records[exam[0].id]).toBeUndefined();
  });
```
`npm test`, `npx tsc --noEmit` 통과 후 따로 커밋한다:
```
git add src
git commit -m "fix: 같은 기기의 다른 창이 저장한 기록을 덮어쓰지 않게"
```

- [ ] **Step 0-1: 앱을 켜 둔 채 날이 바뀔 때, 한 문제만 다시 풀 때**

설치한 앱은 며칠씩 켜진 채로 있다. 홈과 오답노트는 화면을 처음 연 때의 시각으로 복습 목록과 D-day를 세므로, 다음 날 열어도 어제 내용이 남는다. 또 문제 하나를 푼 결과 화면의 "다시 풀기"는 지금과 같은 주소라서 눌러도 아무 일이 없다. 테스트를 먼저 쓰고 실패하는지 본다. 아래 코드는 복사본에서 돌려 확인했다.

`src/features/__tests__/home.test.tsx`: `afterEach`, `vi`를 import하고, `describe` 맨 위에 `afterEach(() => { vi.useRealTimers(); });`, 그리고
```tsx
  it('앱을 켜 둔 채 날이 바뀌면, 다시 볼 때 복습 목록과 D-day 를 새로 센다', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 1, 22) });
    const dueAt = new Date(2027, 0, 2, 9).getTime();
    renderApp('/', { examDate: '2027-01-10', examDateAt: 1, records: { [allQuestions[0].id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt } } } });
    expect(screen.getByText('D-9')).toBeInTheDocument();
    expect(screen.getByText('오늘 복습할 문제가 없어요')).toBeInTheDocument();
    vi.setSystemTime(new Date(2027, 0, 2, 10));
    fireEvent(document, new Event('visibilitychange'));
    expect(screen.getByText('D-8')).toBeInTheDocument();
    expect(screen.getByText('오늘 복습할 문제 1개')).toBeInTheDocument();
  });
```
`src/features/__tests__/review.test.tsx`(import와 `afterEach`는 위와 같고 `fireEvent`도 가져온다):
```tsx
  it('앱을 켜 둔 채 복습할 때가 되면, 다시 볼 때 목록에 나온다', () => {
    vi.useFakeTimers({ toFake: ['Date'], now });
    renderApp('/review', { records: { [a.id]: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 0, review: { stage: 0, dueAt: now + DAY } } } });
    expect(screen.getByRole('button', { name: '오늘 복습 (0)' })).toBeInTheDocument();
    vi.setSystemTime(now + DAY);
    fireEvent(document, new Event('visibilitychange'));
    expect(screen.getByRole('button', { name: '오늘 복습 (1)' })).toBeInTheDocument();
  });
```
`src/features/__tests__/quiz.fixes.test.tsx`:
```tsx
  it('한 문제만 푼 결과 화면에서도 다시 풀기가 듣는다', async () => {
    const q = qs[0];
    renderApp(`/quiz/run?src=question&id=${q.id}`);
    for (let round = 0; round < 2; round++) {
      await userEvent.click(choiceButtons()[(q.answer + 1) % 4]);
      await userEvent.click(screen.getByRole('button', { name: '확인' }));
      await userEvent.click(screen.getByRole('button', { name: '결과 보기' }));
      await userEvent.click(screen.getByRole('link', { name: '다시 풀기' }));
      expect(screen.getByText('1 / 1')).toBeInTheDocument();
    }
  });
```

`src/lib/useNow.ts`
```ts
import { useEffect, useState } from 'react';

/** 지금 시각. 화면이 다시 보일 때마다 새로 읽어서, 앱을 켜 둔 채 날이 바뀌어도 복습 목록과 D-day 가 맞는다. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') setNow(Date.now()); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);
  return now;
}
```
- `HomePage.tsx`: `const now = useNow();`를 두고 `daysUntil(examDate, now)`, `dueQuestionIds(records, now)`(의존성에 `now` 추가)로 쓴다.
- `ReviewPage.tsx`: `const [now] = useState(() => Date.now());`를 `const now = useNow();`로 바꾼다.
- `QuizRunPage.tsx`: `search` 대신 이동할 때마다 새로 생기는 `useLocation().key`를 `key`로 쓴다.
```tsx
/** 링크를 누를 때마다(같은 주소의 다시 풀기도) 세션을 새로 시작하도록 key 로 분리한다. */
export default function QuizRunPage() {
  const { key } = useLocation();
  return <QuizRun key={key} />;
}
```
`npm test`, `npx tsc --noEmit` 통과 후 따로 커밋한다:
```
git add src
git commit -m "fix: 켜 둔 앱의 복습 목록이 날짜를 따라가고, 다시 풀기가 항상 듣게"
```

- [ ] **Step 1: 아이콘 만들기**

Run: `npm i -D sharp`

`scripts/make-icons.mjs`
```js
// public/icon.svg 로 홈 화면 아이콘 PNG 를 만든다. 실행: npm run icons
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const BRAND = '#1d2bd8';
const svg = readFileSync('public/icon.svg');
const render = (size) => sharp(svg, { density: (72 * size) / 64 }).resize(size, size).png();

mkdirSync('public/icons', { recursive: true });
for (const size of [192, 512]) await render(size).toFile(`public/icons/icon-${size}.png`);

// maskable: 원형으로 잘려도 그림이 남도록 80% 크기로 가운데에 두고 배경을 채운다.
const inner = await render(410).toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: BRAND } })
  .composite([{ input: inner, gravity: 'centre' }])
  .png()
  .toFile('public/icons/maskable-512.png');
```
`package.json` 스크립트: `"icons": "node scripts/make-icons.mjs"`. 실행한 뒤 PNG 3개를 직접 열어 확인한다(파란 배경, 노란 번개, maskable은 네 모서리까지 파란색).

- [ ] **Step 2: 매니페스트 아이콘**

`vite.config.ts`의 `manifest.icons`:
```ts
icons: [
  { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
],
```
`workbox.globPatterns`에 `png` 추가: `['**/*.{js,css,html,svg,png,woff2}']`.

- [ ] **Step 3: Pages 워크플로**

`.github/workflows/pages.yml`
```yaml
name: Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

- [ ] **Step 4: 리눅스 CI 에서 깨질 만한 것 미리 확인**

- `.gitattributes`: `* text=auto` 와 `gradlew text eol=lf`, `*.sh text eol=lf`, `*.bat text eol=crlf`, `*.png binary`, `*.jar binary`, `*.p12 binary`.
- `vite.config.ts`의 `test`에 `testTimeout: 30_000`을 둔다. 그림을 촘촘히 훑는 시험은 이 PC에서도 바쁠 때 3~4초가 걸려, 느린 CI 에서는 기본값 5초를 넘을 수 있다.
- CI 시계는 UTC 다. `TZ=UTC npm test`(Git Bash)가 통과하는지 확인한다. 실패하면 앱이 아니라 테스트의 시간대 가정을 고치고, 앱 쪽 문제로 보이면 보고한다.
- `package-lock.json`에 리눅스용 바이너리 항목이 있는지 확인한다: `@rolldown/binding-linux-x64-gnu`, `lightningcss-linux-x64-gnu`, `@typescript/typescript-linux-x64`, `@img/sharp-linux-x64`. 하나라도 없으면 보고한다.

- [ ] **Step 5: README**

`README.md`(한국어, 한 화면 분량): 무엇인지 한 문단 / 휴대폰에 설치하는 법 두 가지(① Chrome 에서 Pages 주소를 열고 메뉴 → "홈 화면에 추가" 또는 "앱 설치", ② APK 고정 주소에서 내려받아 설치, 처음 한 번 "출처를 알 수 없는 앱" 허용) / 기록이 저장되는 곳(그 기기 안에만 저장되고 PWA·APK·Claude 아티팩트의 기록은 서로 따로 쌓임, 앱을 지우거나 앱 데이터를 삭제하면 사라짐) / 개발 명령(`npm install`, `npm run dev`, `npm test`, `npm run build`) / 문제 추가하는 법(`src/content/<과목>.ts`에 항목을 추가하고 `npm test`) / 문제는 기출 유형을 참고해 새로 쓴 것이고 기술기준은 2026년 1월 5일 시행 한국전기설비규정(기후에너지환경부 공고 제2025-227호)과 대조했다는 안내.

- [ ] **Step 6: Commit**

`npm test`, `npx tsc --noEmit`, `npm run build` 통과 후
```
git add -A
git commit -m "feat: 홈 화면 앱 아이콘과 GitHub Pages 배포"
```

- [ ] **Step 7(컨트롤러): 하위 경로 확인**

`npx vite preview --base /jeongi-gisa-dohae/`로 열어 매니페스트·아이콘·서비스 워커 등록·오프라인 새로고침을 확인한다.

### Task 18: 안드로이드 앱(Capacitor)과 APK 자동 빌드

> 2026-12-23: 구현한 뒤 검토에서 나온 지적으로 아래 Step 3~5의 코드가 네 군데 바뀌었다(커밋 6ccaf63).
> ① 안드로이드 아이콘은 PNG 여러 장 대신 `res/drawable/ic_launcher_foreground.xml` 하나로 그린다. 번개의 가운데는 x = 34가 아니라 32이다. `make-icons.mjs`는 웹 아이콘만 만든다.
> ② `versionCode`는 1970년부터 센 분, `versionName`은 `package.json`의 버전 뒤에 실행 번호를 붙인 것이다. 실행 번호는 워크플로를 새로 만들면 1로 돌아가서, 덮어 설치할 수 없게 된다.
> ③ 에뮬레이터 점검은 아래 메뉴의 "과목"을 눌렀다가 뒤로 가기로 홈에 돌아오는 것까지 본다.
> ④ 릴리스는 `main`에서만, APK를 붙여서 만든다. 다시 돌려도 이름이 부딪히지 않도록 결과 파일은 덮어쓴다.

**Files:**
- Create: `capacitor.config.json`, `android/`(생성물 커밋), `android/app/dohae.p12`(이 앱 전용 서명 키), `src/native.ts`, `src/native.test.ts`, `scripts/smoke-apk.sh`, `.github/workflows/android.yml`
- Modify: `src/main.tsx`, `package.json`, `package-lock.json`, `scripts/make-icons.mjs`, `android/app/build.gradle`, `android/app/src/main/res/**`

**Interfaces:**
- Consumes: `npm run build:embed` → `dist-embed/`, `import.meta.env.MODE === 'embed'`, `scripts/make-icons.mjs`, CSS `--safe-*`(Capacitor 9는 `viewport-fit=cover`일 때 `env(safe-area-inset-*)`에 실제 값을 준다)
- Produces: `src/native.ts`의 `setupNativeBack(): void`, `main`에 푸시할 때마다 새 `dohae.apk`가 붙는 GitHub 릴리스

- [ ] **Step 1: Capacitor 프로젝트**

Run: `npm i @capacitor/core@^9 @capacitor/android@^9 @capacitor/app@^9` 와 `npm i -D @capacitor/cli@^9`

`capacitor.config.json` — TypeScript 7에는 CLI가 `.ts` 설정을 읽을 때 쓰는 변환 API가 없으므로 JSON으로 둔다.
```json
{
  "appId": "io.github.kimnokdu.dohae",
  "appName": "도해노트",
  "webDir": "dist-embed"
}
```
Run: `npm run build:embed` → `npx cap add android` → `npx cap sync android`. SDK 없이 끝나야 한다. `git update-index --add --chmod=+x android/gradlew`로 실행 권한을 남기고, `git ls-files -s android/gradlew`가 `100755`, `git ls-files --eol android/gradlew`가 `i/lf`인지 확인한다.

- [ ] **Step 2: 뒤로 가기**

안드로이드의 뒤로 가기 버튼은 `@capacitor/app` 없이는 어느 화면에서든 앱을 닫는다. 테스트를 먼저 쓴다.

`src/native.test.ts`
```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BackButtonListenerEvent } from '@capacitor/app';

const h = vi.hoisted(() => ({ isNative: vi.fn(), addListener: vi.fn(), exitApp: vi.fn() }));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: h.isNative } }));
vi.mock('@capacitor/app', () => ({ App: { addListener: h.addListener, exitApp: h.exitApp } }));

import { setupNativeBack } from './native';

/** 등록된 뒤로 가기 처리를 부른다. */
const pressBack = (event: BackButtonListenerEvent) => {
  expect(h.addListener).toHaveBeenCalledWith('backButton', expect.any(Function));
  (h.addListener.mock.calls[0][1] as (e: BackButtonListenerEvent) => void)(event);
};

describe('안드로이드 뒤로 가기', () => {
  beforeEach(() => vi.resetAllMocks());

  it('웹에서는 아무것도 등록하지 않는다', () => {
    h.isNative.mockReturnValue(false);
    setupNativeBack();
    expect(h.addListener).not.toHaveBeenCalled();
  });

  it('이전 화면이 있으면 그 화면으로 간다', () => {
    h.isNative.mockReturnValue(true);
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    setupNativeBack();
    pressBack({ canGoBack: true });
    expect(back).toHaveBeenCalledOnce();
    expect(h.exitApp).not.toHaveBeenCalled();
  });

  it('첫 화면이면 앱을 닫는다', () => {
    h.isNative.mockReturnValue(true);
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    setupNativeBack();
    pressBack({ canGoBack: false });
    expect(h.exitApp).toHaveBeenCalledOnce();
    expect(back).not.toHaveBeenCalled();
  });
});
```

`src/native.ts`
```ts
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

/** 안드로이드 앱의 뒤로 가기: 앱 안의 이전 화면으로 가고, 더 없으면 앱을 닫는다. */
export function setupNativeBack(): void {
  if (!Capacitor.isNativePlatform()) return;
  void App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) window.history.back();
    else void App.exitApp();
  });
}
```
`src/main.tsx`
```ts
if (import.meta.env.MODE === 'embed') void import('./native').then((m) => m.setupNativeBack());
```
확인: `grep -rlE 'Capacitor|backButton' dist`가 아무것도 찾지 않아야 하고(웹사이트에는 이 코드가 없다), `dist-embed/assets`에는 `native-*.js`, `web-*.js`가 생긴다.

- [ ] **Step 3: 아이콘과 시작 화면**

`scripts/make-icons.mjs`를 아래로 바꾼다. 안드로이드 프로젝트가 있으면 적응형 아이콘과 옛 방식 아이콘까지 만든다.
```js
// public/icon.svg 로 홈 화면 아이콘(웹)과 안드로이드 아이콘 PNG 를 만든다. 실행: npm run icons
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const BRAND = '#1d2bd8';
const svg = readFileSync('public/icon.svg', 'utf8');
const render = (source, size) => sharp(Buffer.from(source), { density: (72 * size) / 64 }).resize(size, size).png();

mkdirSync('public/icons', { recursive: true });
for (const size of [192, 512]) await render(svg, size).toFile(`public/icons/icon-${size}.png`);

// maskable: 원형으로 잘려도 그림이 남도록 80% 크기로 가운데에 두고 배경을 채운다.
await sharp({ create: { width: 512, height: 512, channels: 4, background: BRAND } })
  .composite([{ input: await render(svg, 410).toBuffer(), gravity: 'centre' }])
  .png()
  .toFile('public/icons/maskable-512.png');

const RES = 'android/app/src/main/res';
if (existsSync(RES)) {
  const bolt = svg.match(/<path d="([^"]+)"/)[1];
  // 번개(x 16~52, y 6~58)를 캔버스 가운데에 높이 46%로 둔다. 적응형 아이콘은 가운데 원만 남기고 잘린다.
  const scale = (64 * 0.46) / 52;
  const foreground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path transform="translate(32 32) scale(${scale}) translate(-34 -32)" d="${bolt}" fill="#ffd43b"/></svg>`;
  const round = svg.replace(/<rect [^>]*\/>/, `<circle cx="32" cy="32" r="32" fill="${BRAND}"/>`).replace('<path ', '<path transform="translate(32 32) scale(.8) translate(-34 -32)" ');
  for (const [density, size, canvas] of [['mdpi', 48, 108], ['hdpi', 72, 162], ['xhdpi', 96, 216], ['xxhdpi', 144, 324], ['xxxhdpi', 192, 432]]) {
    await render(svg, size).toFile(`${RES}/mipmap-${density}/ic_launcher.png`);
    await render(round, size).toFile(`${RES}/mipmap-${density}/ic_launcher_round.png`);
    await render(foreground, canvas).toFile(`${RES}/mipmap-${density}/ic_launcher_foreground.png`);
  }
}
```
`values/ic_launcher_background.xml`의 색을 `#1D2BD8`로 바꾼다. 실행한 뒤 만들어진 PNG를 열어 본다: 전경 그림은 투명 배경에 번개만 있고, 가운데 지름 2/3 원 안에 여유 있게 들어와야 한다.

시작 화면: `res/values/styles.xml`의 `AppTheme.NoActionBarLaunch`에서 `android:background`(Capacitor 로고 그림)를 빼고 `windowSplashScreenBackground` = `@color/ic_launcher_background`, `windowSplashScreenAnimatedIcon` = `@mipmap/ic_launcher_foreground`를 넣는다. 모든 `drawable*/splash.png`를 지우고, 쓰이지 않게 된 템플릿 아이콘 XML(`drawable-v24/ic_launcher_foreground.xml`, `drawable/ic_launcher_background.xml`)은 참조가 없는지 확인한 뒤 지운다. Capacitor 로고가 어디에도 남지 않아야 한다.

- [ ] **Step 4: 서명과 버전**

설치된 앱을 새 APK로 덮어쓰려면 서명이 매번 같아야 한다. 이 앱 전용 키를 한 번 만들어 커밋한다(공개 저장소에 키가 보이는 점은 개인 학습 앱이라 감수, Ruling R19). `keytool`이 없으므로 openssl로 만든다: RSA 2048, 유효기간 10000일, 주체 `CN=dohae`(개인 정보 없음), 별칭 `dohae`, 저장·키 비밀번호 `dohae-apk`. 임시 파일은 스크래치 폴더에 두고 `android/app/dohae.p12`만 커밋한다.

`android/app/build.gradle`
```gradle
    defaultConfig {
        // … 기존 값 유지, 아래 두 줄만 바꾼다
        versionCode = (System.getenv('GITHUB_RUN_NUMBER') ?: '1').toInteger()
        versionName = new groovy.json.JsonSlurper().parse(file('../../package.json')).version
    }
    signingConfigs {
        release {
            storeFile = file('dohae.p12')
            storeType = 'pkcs12'
            storePassword = 'dohae-apk'
            keyAlias = 'dohae'
            keyPassword = 'dohae-apk'
        }
    }
    buildTypes {
        release {
            // … 기존 값 유지
            signingConfig = signingConfigs.release
        }
    }
```
템플릿 `.gitignore`가 `dohae.p12`를 무시하지 않는지 `git check-ignore`로 확인한다.

- [ ] **Step 5: 에뮬레이터 확인 스크립트와 워크플로**

`scripts/smoke-apk.sh`
```bash
#!/usr/bin/env bash
# 에뮬레이터에 APK 를 설치하고 홈 화면의 글자가 실제로 보이는지 확인한다.
set -euo pipefail
apk=$1
pkg=io.github.kimnokdu.dohae
mkdir -p smoke
adb install -r "$apk"
adb logcat -c
adb shell am start -W -n "$pkg/.MainActivity"
found=
for _ in $(seq 1 24); do
  sleep 5
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || continue
  adb pull /sdcard/ui.xml smoke/ui.xml >/dev/null 2>&1 || continue
  # 한글이 &#xxxx; 로 적혀 나오는 기기도 있어 풀어서 찾는다.
  if python3 -c "import html,sys; sys.exit('아직 푼 문제가 없어요' not in html.unescape(open('smoke/ui.xml', encoding='utf-8').read()))"; then found=1; break; fi
done
adb exec-out screencap -p > smoke/home.png || true
adb logcat -d > smoke/logcat.txt || true
if [ -z "$found" ]; then
  echo '홈 화면이 보이지 않습니다.'
  grep -A20 'FATAL EXCEPTION' smoke/logcat.txt | head -40 || true
  exit 1
fi
adb shell pidof "$pkg"
```
찾는 문구는 기록이 없을 때 홈에 반드시 보이는 글자여야 한다(`src/features/__tests__/home.test.tsx`에서 확인).

`.github/workflows/android.yml`
```yaml
name: Android APK

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: android
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: '21'
          cache: gradle
      - run: npm ci
      - run: npm test
      - run: npm run build:embed
      - run: npx cap sync android
      - run: ./gradlew assembleRelease
        working-directory: android
      - run: cp android/app/build/outputs/apk/release/app-release.apk dohae.apk
      - uses: actions/upload-artifact@v7
        with:
          name: dohae-apk
          path: dohae.apk
          if-no-files-found: error

  smoke:
    needs: build
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v7
      - uses: actions/download-artifact@v8
        with:
          name: dohae-apk
      - name: Enable KVM
        run: |
          echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules
          sudo udevadm control --reload-rules
          sudo udevadm trigger --name-match=kvm
      - uses: reactivecircus/android-emulator-runner@v2
        with:
          api-level: 35
          target: google_apis
          arch: x86_64
          profile: pixel_7
          script: bash scripts/smoke-apk.sh dohae.apk
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: smoke
          path: smoke/

  release:
    needs: smoke
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: write
    steps:
      - uses: actions/download-artifact@v8
        with:
          name: dohae-apk
      - name: 릴리스에 APK 올리기
        env:
          GH_TOKEN: ${{ github.token }}
          TAG: apk-${{ github.run_number }}
        run: |
          gh release view "$TAG" --repo "$GITHUB_REPOSITORY" >/dev/null 2>&1 ||
            gh release create "$TAG" --repo "$GITHUB_REPOSITORY" --target "$GITHUB_SHA" --title "도해노트 $TAG" --notes "휴대폰에서 dohae.apk 를 내려받아 설치하세요. 이미 설치했다면 그대로 덮어쓰면 되고 기록은 유지됩니다."
          gh release upload "$TAG" dohae.apk --repo "$GITHUB_REPOSITORY" --clobber
```

- [ ] **Step 6: Commit**

`npm test`, `npx tsc --noEmit`, `npm run build`, `npm run build:embed`, `npx cap sync android` 통과 후
```
git add -A
git commit -m "feat: 안드로이드 앱과 APK 자동 빌드"
```
커밋에 `android/app/build`, `android/.gradle`, `android/app/src/main/assets/public` 같은 산출물과 이 PC의 경로가 든 `local.properties`가 들어가지 않아야 한다.

### 배포 (컨트롤러, 최종 리뷰 뒤)

1. 최종 리뷰를 통과한 `feat/study-app`을 `main`에 병합한다.
2. 사용자에게 공개 범위(앱 코드, 문제·해설, 기획 문서, 서명 키)를 알리고 저장소 생성·푸시 허락을 받는다.
3. GitHub 커넥터로 공개 저장소를 만들고 `main`을 푸시한다(Git 로그인 창은 사용자가 처리).
4. Settings → Pages → Source 를 "GitHub Actions"로 바꾼다(사용자).
5. 두 워크플로가 성공했는지, Pages 주소와 APK 고정 주소가 열리는지 확인하고 설치 방법을 안내한다.
