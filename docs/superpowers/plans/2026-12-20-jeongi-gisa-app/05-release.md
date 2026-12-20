# 05 · 마무리 (Task 16)

공통 제약은 `00-overview.md`의 Global Constraints를 따른다.

### Task 16: 분량 검증·PWA·빌드·브라우저 확인·아티팩트 게시

**Files:**
- Modify: `src/content/__tests__/integrity.test.ts`(분량 기준), `vite.config.ts`(PWA), `src/main.tsx`(SW 등록), `package.json`
- Create: `scripts/list-dist.mjs`

**Interfaces:**
- Consumes: 전체 앱
- Produces: `dist/` 정적 빌드, 본인 전용 Claude 아티팩트(다중 파일) + 기능 선언 `db`·`user`·`ui`

- [ ] **Step 1: 분량 기준 테스트 추가**

`integrity.test.ts`에 추가:
```ts
import { conceptsBySubject, questionsBySubject } from '../index';
// describe 안:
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
```
Run: `npm test` → PASS (Task 11~15 완료 상태에서)

- [ ] **Step 2: PWA 설정**

Run: `npm i -D vite-plugin-pwa` — 설치된 Vite 메이저와 피어 의존성이 맞지 않으면 플러그인이 지원하는 Vite 메이저로 `vite`를 맞춘다(`npm i -D vite@<지원 메이저>`) 후 `npm test`·`npm run build` 재확인.

`vite.config.ts`
```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      injectRegister: null,
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: '전기기사 필기 도해노트',
        short_name: '전기기사',
        lang: 'ko',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f6f7f9',
        theme_color: '#1c7ed6',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
    }),
  ],
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], css: false },
});
```

`src/main.tsx` 끝에 추가(아티팩트 안에서는 등록하지 않음):
```ts
if (!('claude' in window) && 'serviceWorker' in navigator && import.meta.env.PROD) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
}
```
`src/vite-env.d.ts`에 `/// <reference types="vite-plugin-pwa/client" />` 추가.

- [ ] **Step 3: 빌드와 산출물 목록**

Run: `npm run build`
Expected: 성공, 경고는 청크 크기 정도만.

`scripts/list-dist.mjs` — `dist/` 아래 파일을 재귀로 나열해 `{ as, path }` JSON 배열로 출력(게시 도구에 넘길 목록).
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
Run: `node scripts/list-dist.mjs dist`
Expected: `index.html`, `assets/*.js|css|woff2…`, `icon.svg`, `manifest.webmanifest`, `sw.js` 등, 256개 이하.

- [ ] **Step 4: 브라우저 확인(내장 브라우저)**

`.claude/launch.json`에 `npm run preview -- --port 4173` 구성을 넣고 `preview_start`로 연다. 확인 항목:
1. 홈 첫 화면: 빈 상태 안내, D-day 입력, 동기화 배지 `기기에만 저장`
2. 과목 → 각 과목 개념 카드 1개 이상: 공식(KaTeX)·도해·표가 깨지지 않음
3. 문제 풀이: 정답/오답, 단계별 해설에서 도해 강조가 단계마다 바뀜, 북마크
4. 오답노트: 방금 틀린 문제가 `오답 전체`에 있음(기한은 1일 후)
5. 모의고사 과목당 5문항: 타이머, 제출, 과목별 점수·과락 표시, 결과 해설
6. 통계: 정답률 막대·취약 단원·모의고사 기록
7. `resize_window` mobile(375×812)과 desktop에서 가로 스크롤 없음, 다크 모드(`colorScheme: 'dark'`) 가독성
8. 새로고침 후 기록 유지
9. 콘솔 오류 없음(`read_console_messages onlyErrors`)
발견한 문제는 고치고 해당 화면 테스트를 보강한 뒤 다시 빌드한다. 확인 후 `resize_window preset desktop`으로 되돌린다.

- [ ] **Step 5: 아티팩트 게시**

1. claude-artifacts `guide`의 `pages` 주제를 읽고 규칙을 확인한다.
2. `publish_files`로 새 아티팩트 생성: `title: '전기기사 필기 도해노트'`, `icon: 'book'`, `files`: Step 3 목록 전체(`as`/`path`).
3. 게시 결과의 slug로 `declare_capabilities`: `{ db: {}, user: {}, ui: { claims: 'all' } }`.
4. 결과 URL을 사용자에게 전달하고, 동기화는 본인이 링크를 열어 문제를 하나 푼 뒤 `db_list`(slug, `data/users`)로 문서가 생겼는지 확인할 수 있다고 안내한다(열어 보기 전에는 확인 불가).

- [ ] **Step 6: Commit**

```
git add -A
git commit -m "chore: 분량 검증·PWA·빌드 목록 스크립트"
```
