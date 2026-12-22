# 05 · 마무리 (Task 16)

공통 제약은 `00-overview.md`의 Global Constraints를 따른다.

2026-12-22 개정: 휴대폰 앱(Task 17·18)까지 고려해 빌드 모드, 새 버전 적용 방식, 화면 안전 영역, 정답 배치 검사를 다시 정했다.

### Task 16: 분량·배치 검증, PWA, 빌드, 브라우저 확인, 아티팩트 게시

**Files:**
- Modify: `src/content/__tests__/integrity.test.ts`, `src/content/em.ts`(보기 순서만), `src/content/pw.ts`(문구 2곳), `src/content/kec.ts`(문구 1곳), `vite.config.ts`, `src/main.tsx`, `src/theme.css`, `index.html`, `public/icon.svg`, `package.json`, `package-lock.json`, `.gitignore`
- Create: `src/pwa.ts`, `src/pwa.test.ts`(기존 `src/App.test.tsx`와 같은 자리), `src/vite-env.d.ts`, `scripts/list-dist.mjs`

**Interfaces:**
- Consumes: 전체 앱
- Produces:
  - `npm run build` → `dist/`: 웹사이트용(서비스 워커·매니페스트 포함)
  - `npm run build:embed` → `dist-embed/`: Claude 아티팩트와 안드로이드 앱에 넣는 빌드(서비스 워커·매니페스트 없음)
  - `src/pwa.ts`: `canUseServiceWorker(win: object, nav: object): boolean`, `canReloadNow(hash: string): boolean`
  - CSS 변수 `--safe-top`, `--safe-right`, `--safe-bottom`, `--safe-left`

Step 1~6은 구현 담당, Step 7~8은 컨트롤러가 한다.

- [ ] **Step 1: 콘텐츠 검사 추가**

`integrity.test.ts`의 `describe` 안에 추가(`conceptsBySubject`, `questionsBySubject`는 `../index`, `parseRich`는 `../../components/parseRich`에서 가져온다):
```ts
it('과목마다 개념 6개 이상·문항 12개 이상', () => {
  for (const s of subjects) {
    expect(conceptsBySubject(s.id).length, s.id).toBeGreaterThanOrEqual(6);
    expect(questionsBySubject(s.id).length, s.id).toBeGreaterThanOrEqual(12);
  }
});

it('과목 안에서 정답 번호가 한쪽으로 쏠리지 않는다(각 번호 비율 ≤ 50%)', () => {
  for (const s of subjects) {
    const qs = questionsBySubject(s.id);
    for (const k of [0, 1, 2, 3]) expect(qs.filter((q) => q.answer === k).length / qs.length, `${s.id} ${k}`).toBeLessThanOrEqual(0.5);
  }
});

it('정답 번호가 주기적으로 반복되지 않는다', () => {
  for (const s of subjects) {
    const seq = questionsBySubject(s.id).map((q) => q.answer);
    for (const p of [2, 3, 4]) {
      const len = Math.max(6, p * 2); // 적어도 두 주기를 본다
      for (let i = 0; i + len <= seq.length; i++) {
        const w = seq.slice(i, i + len);
        expect(w.every((v, j) => j < p || v === w[j - p]), `${s.id} ${i + 1}번째 문항부터 주기 ${p}`).toBe(false);
      }
    }
  }
});

it('서식 기호($ 수식, ** 강조)의 짝이 맞는다', () => {
  const texts: [string, string][] = [
    ...allConcepts.flatMap((c) =>
      [c.title, ...c.summary, ...c.points, ...c.traps, ...c.formulas.map((f) => f.label), ...(c.tables ?? []).flatMap((t) => [t.title, ...t.headers, ...t.rows.flat()])]
        .map((t): [string, string] => [c.id, t])),
    ...allQuestions.flatMap((q) => [q.stem, ...q.choices, ...q.steps.map((s) => s.text), q.tip ?? ''].map((t): [string, string] => [q.id, t])),
  ];
  for (const [id, t] of texts) {
    for (const seg of parseRich(t)) if (seg.kind !== 'math') expect(seg.value, id).not.toMatch(/\$|\*\*/);
  }
});
```
실행하면 주기 검사만 `em`에서 실패해야 한다(현재 정답 순서 0 2 1 3 0 1 2 3 0 1 2 3 0 1 2). em-q05~em-q15의 정답 위치를 차례로 **2, 0, 3, 1, 1, 3, 0, 2, 1, 0, 3** 으로 바꾼다. 방법: 정답 보기와 옮길 자리의 보기를 서로 맞바꾸고 `answer`를 고친다. 보기 글자·문제·해설은 한 글자도 바꾸지 않는다. 다른 검사가 실패하면 고치지 말고 보고한다.

- [ ] **Step 2: 남은 문구 3곳**

- `pw.ts` pw-q09 2번째 단계: "도해에서 지락 상태의 도해에서 건전상 두 선이 강조된다." → "지락 상태의 도해에서 건전상 두 선이 강조된다."
- `pw.ts` pw-q14 함정의 마지막 문장("1.5 는 분자가 …") → "1.5 는 20 kW 를 두 번 더해 합을 120 kW 로 잘못 구한 값(120/80)이다." (해당 문항의 개별 최대전력이 50·30·20 kW, 합성 최대가 80 kW 인지 먼저 확인하고, 다르면 보고한다.)
- `kec.ts` 전주 매설 암기 포인트: "전주 매설(16 m 이하·6.8 kN 이하): …" → "전주 매설(연약 지반 제외, 16 m 이하·6.8 kN 이하): …"

- [ ] **Step 3: PWA 설정과 새 버전 적용 방식**

Run: `npm i -D vite-plugin-pwa@^2` (Vite 8 지원, 버전을 내릴 필요 없음)

`vite.config.ts`
```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// production: 웹사이트(GitHub Pages). 서비스 워커로 오프라인에서도 열린다.
// embed: Claude 아티팩트와 안드로이드 앱에 넣는 빌드. 파일이 이미 함께 들어 있어 서비스 워커를 쓰지 않는다.
export default defineConfig(({ mode }) => ({
  base: './',
  build: { outDir: mode === 'embed' ? 'dist-embed' : 'dist' },
  plugins: [
    react(),
    VitePWA({
      disable: mode !== 'production',
      injectRegister: null,
      registerType: 'prompt',
      includeAssets: ['icon.svg'],
      manifest: {
        id: './',
        name: '전기기사 필기 도해노트',
        short_name: '도해노트',
        lang: 'ko',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#1d2bd8',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
    }),
  ],
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], css: false },
}));
```

`src/vite-env.d.ts`
```ts
/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />
```

`src/pwa.ts` — `registerType: 'autoUpdate'`는 새 버전을 받는 즉시 화면을 새로고침해 풀던 모의고사 답을 지우므로 쓰지 않는다.
```ts
/** 서비스 워커를 쓸 수 있는 환경인지. Claude 아티팩트 안에서는 쓰지 않는다. */
export function canUseServiceWorker(win: object, nav: object): boolean {
  return !('claude' in win) && 'serviceWorker' in nav;
}

/** 새로고침해도 잃을 것이 없는 화면인지. 문제 풀이·모의고사는 진행 상태가 화면에만 있다. */
export function canReloadNow(hash: string): boolean {
  return !/^#\/(quiz\/run|mock)(?=[/?]|$)/.test(hash);
}
```

`src/pwa.test.ts` (먼저 쓰고 실패를 확인)
```ts
import { describe, expect, it } from 'vitest';
import { canReloadNow, canUseServiceWorker } from './pwa';

describe('canUseServiceWorker', () => {
  it('Claude 아티팩트 안에서는 쓰지 않는다', () => {
    expect(canUseServiceWorker({ claude: {} }, { serviceWorker: {} })).toBe(false);
  });
  it('지원하지 않는 브라우저에서는 쓰지 않는다', () => {
    expect(canUseServiceWorker({}, {})).toBe(false);
  });
  it('그 밖의 브라우저에서는 쓴다', () => {
    expect(canUseServiceWorker({}, { serviceWorker: {} })).toBe(true);
  });
});

describe('canReloadNow', () => {
  it.each(['#/quiz/run', '#/quiz/run?src=subject&id=em', '#/mock', '#/mock?n=5&seed=7'])('%s: 푸는 중이라 미룬다', (h) => {
    expect(canReloadNow(h)).toBe(false);
  });
  it.each(['', '#/', '#/quiz', '#/review', '#/stats', '#/concepts/em-gauss'])('%s: 바로 적용한다', (h) => {
    expect(canReloadNow(h)).toBe(true);
  });
});
```

`src/main.tsx` 끝에 추가
```ts
// 웹사이트 빌드에서만 서비스 워커를 등록한다(embed 빌드에는 이 코드가 남지 않는다).
if (import.meta.env.MODE === 'production' && canUseServiceWorker(window, navigator)) {
  void import('virtual:pwa-register').then(({ registerSW }) => {
    const applyUpdate = registerSW({
      immediate: true,
      // 문제를 푸는 중이면 미루고, 다음에 앱을 열 때 적용한다.
      onNeedRefresh: () => {
        if (canReloadNow(window.location.hash)) void applyUpdate(true);
      },
    });
  });
}
```

`package.json`: `"build:embed": "tsc --noEmit && vite build --mode embed"` 스크립트와 `"engines": { "node": ">=24" }` 추가. `.gitignore`에 `dist-embed` 추가.

- [ ] **Step 4: 색·메타·안전 영역**

`index.html` `<head>`: 기존 `theme-color` 한 줄을 아래 두 줄로 바꾸고(상태 표시줄이 머리글 배경과 이어지게), `<title>` 바로 다음에 두 메타를 넣는다.
```html
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#161827" />
…
<title>전기기사 필기 도해노트</title>
<meta name="claude:search" content="전기기사 필기 시험을 혼자 준비하는 사람을 위한 학습 앱입니다. 전기자기학, 전력공학, 전기기기, 회로이론 및 제어공학, 전기설비기술기준 5과목의 빈출 개념 35개와 기출 유형 84문항이 들어 있습니다. 문제마다 단계별 풀이와 함께 움직이는 그림(페이저, 회로, 파형, 토크 곡선, 접지, 가공전선 높이)으로 설명합니다. 틀린 문제의 간격 반복 복습, 과목별 과락을 판정하는 미니 모의고사, 학습 통계를 제공합니다." />
<meta name="description" content="전기기사 필기 5과목의 빈출 개념과 기출 유형 문제를 단계별 그림 해설로 공부하는 앱" />
```
개념·문항 수는 실제 수(현재 35·84)와 같아야 한다.

`public/icon.svg`: 배경 `#1c7ed6` → `#1d2bd8`.

`src/theme.css`: 상태 표시줄·내비게이션 바·카메라 구멍 뒤로 화면이 넓어지는 환경(안드로이드 앱)에서 내용이 가리지 않게 한다. `:root` 첫 블록에 변수를 두고 기존 규칙을 아래 값으로 바꾼다(나머지 속성은 그대로).
```css
:root { --safe-top: env(safe-area-inset-top, 0px); --safe-right: env(safe-area-inset-right, 0px); --safe-bottom: env(safe-area-inset-bottom, 0px); --safe-left: env(safe-area-inset-left, 0px); }
.app { padding: 0 var(--safe-right) calc(var(--tabbar-h) + var(--safe-bottom)) var(--safe-left); }
.app-header { padding: calc(10px + var(--safe-top)) 16px 10px; }
.tabbar { height: calc(var(--tabbar-h) + var(--safe-bottom)); padding: 0 var(--safe-right) var(--safe-bottom) var(--safe-left); }
.sticky-cta { bottom: calc(var(--tabbar-h) + var(--safe-bottom) + 8px); }
.timer { top: calc(var(--header-h) + var(--safe-top)); }
```
`theme.css`에 `env(safe-area` 가 `:root` 변수 정의 밖에 남아 있지 않아야 한다.

- [ ] **Step 5: 빌드와 산출물 목록**

`scripts/list-dist.mjs` — 폴더 아래 파일을 `{ as, path }` JSON 배열로 출력(게시 도구에 넘길 목록).
```js
import { readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist');
const out = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else out.push({ as: relative(root, p).split('\\').join('/'), path: p });
  }
})(root);
console.log(JSON.stringify(out, null, 1));
console.error(`${out.length} files`);
```
Run: `npm run build`, `npm run build:embed`, `node scripts/list-dist.mjs dist`, `node scripts/list-dist.mjs dist-embed`

Expected(보고서에 실제 출력으로 남긴다):
- 두 빌드 모두 성공. 경고는 청크 크기 정도만.
- `dist/`: `index.html`(`rel="manifest"` 있음), `sw.js`, `manifest.webmanifest`, `icon.svg`, `assets/*`. `sw.js`의 사전 캐시 목록에 `index.html`과 KaTeX `woff2`가 있다.
- `dist-embed/`: `sw.js`·`manifest.webmanifest`·`workbox-*`·`registerSW*`가 없고, `index.html`에 `rel="manifest"`가 없고, `assets/*.js`에 `serviceWorker` 문자열이 없다.
- 두 폴더 모두 파일 256개 이하, `index.html`의 자산 경로는 `./`로 시작한다.

- [ ] **Step 6: Commit**

전체 `npm test`·`npx tsc --noEmit` 통과 후
```
git add -A
git commit -m "feat: PWA 빌드·콘텐츠 배치 검사·안전 영역"
```

- [ ] **Step 7(컨트롤러): 브라우저 확인(내장 브라우저)**

`npm run preview`로 `dist/`를 연다. 확인 항목:
1. 홈 첫 화면: 빈 상태 안내, D-day 입력, 동기화 배지 `기기에만 저장`
2. 과목 → 각 과목 개념 카드 1개 이상: 공식(KaTeX)·도해·표가 깨지지 않음. 전력공학 접지방식 표(4칸)와 기술기준 특고압 높이 표(4칸)가 375px에서 읽힘
3. 문제 풀이: 정답/오답, 단계별 해설에서 도해 강조가 단계마다 바뀜, 북마크
4. 오답노트: 방금 틀린 문제가 `오답 전체`에 있음(기한은 1일 후)
5. 모의고사 과목당 5문항: 타이머, 제출, 과목별 점수·과락 표시, 결과 해설
6. 통계: 정답률 막대·취약 단원·모의고사 기록
7. 375×812와 데스크톱에서 가로 스크롤 없음, 다크 모드 가독성
8. `--safe-top: 40px`, `--safe-bottom: 48px`를 넣었을 때 머리글·타이머·하단 탭·고정 버튼이 겹치지 않음
9. 새로고침 후 기록 유지, 서버를 끈 뒤 새로고침해도 열림(오프라인)
10. 콘솔 오류 없음

발견한 문제는 구현 담당에게 돌려보내 고치고 다시 확인한다.

- [ ] **Step 8(컨트롤러): 아티팩트 게시**

1. `publish_files`로 `dist-embed/` 전체를 새 아티팩트로 게시: 제목 `전기기사 필기 도해노트`, 아이콘 `book`.
2. `declare_capabilities`: `{ db: {}, user: {}, ui: { claims: 'all' } }`.
3. 결과 주소를 사용자에게 전달한다. 동기화는 사용자가 열어 문제를 하나 푼 뒤에 확인할 수 있다고 알린다.
