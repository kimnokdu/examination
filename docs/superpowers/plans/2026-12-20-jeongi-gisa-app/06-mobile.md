# 06 · 휴대폰 앱 (Task 17–18) — 2026-12-21 사용자 요청으로 추가

사용자 결정(2026-12-21): 안드로이드 폰 · 홈 화면 앱(PWA)과 설치 파일(APK) 둘 다 · Claude 아티팩트(폰·PC 동기화)도 함께 유지 · 호스팅은 GitHub Pages(계정 kimnokdu, 새 **공개** 저장소) · APK는 GitHub Actions에서 자동 빌드해 Releases에 게시.

공통 제약은 `00-overview.md`의 Global Constraints를 따른다. 아티팩트 밖(PWA·APK)에서는 `window.claude`가 없으므로 기록은 기기 저장(동기화 배지 "기기에만 저장")이고, 이는 설계대로의 폴백이다.

저장소 이름: `jeongi-gisa-dohae` → 주소 `https://kimnokdu.github.io/jeongi-gisa-dohae/`

### Task 17: GitHub 저장소 + Pages 배포 워크플로

**Files:** Create `.github/workflows/pages.yml`, `README.md`(한 문단: 무엇인지·설치 방법), `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`, `scripts/make-icons.mjs` · Modify `vite.config.ts`(PWA manifest icons), `package.json`(script `icons`)

- PNG 아이콘: `public/icon.svg`에서 `sharp`(devDependency)로 192/512/maskable-512(안전 여백 20%, 배경 `#1d2bd8`) 생성하는 `scripts/make-icons.mjs` + `npm run icons`. 생성된 PNG는 커밋한다. manifest `icons`에 PNG 3종(+ maskable purpose) 추가 — Android Chrome 설치 조건.
- manifest: `name` "전기기사 필기 도해노트", `short_name` "도해노트", `start_url` "./", `scope` "./", `display` "standalone", `lang` "ko", `theme_color` "#1d2bd8", `background_color` "#ffffff". `base: './'` 유지(하위 경로 `/jeongi-gisa-dohae/`에서 동작).
- `pages.yml`: `on: push: branches: [main]` + `workflow_dispatch`; Node 24, `npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact@v3`(path dist) → `actions/deploy-pages@v4`; permissions `pages: write`, `id-token: write`; concurrency group pages.
- 로컬 검증: `npm run build` 후 `npx vite preview --base /jeongi-gisa-dohae/`(또는 dist를 하위 경로로 서빙)에서 내장 브라우저로 manifest·SW 등록·오프라인 새로고침 확인.
- 저장소 생성·푸시·Pages 활성화는 컨트롤러가 한다(외부 게시): GitHub 커넥터 `create_repository`(public) → 로컬 `git remote add origin` → `main` 푸시(Git Credential Manager 브라우저 로그인은 사용자) → 사용자가 Settings → Pages → Source "GitHub Actions" 한 번 선택(필요 시) → 워크플로 성공·주소 열림 확인.
- 기능 브랜치 `feat/study-app`는 최종 리뷰 후 `main`에 병합한 다음 푸시한다(finishing 단계와 합침).

### Task 18: Capacitor 안드로이드 + APK 자동 빌드

**Files:** Create `capacitor.config.ts`, `android/`(cap add android 산출물, 커밋), `android/app/debug.keystore`(고정 디버그 키), `.github/workflows/android.yml` · Modify `package.json`, `.gitignore`(android/app/build 등 Capacitor 권장 항목)

- `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`(최신 안정) 설치. `appId` "io.github.kimnokdu.dohae", `appName` "도해노트", `webDir` "dist". `npx cap add android`(로컬, SDK 불필요) → 산출물 커밋.
- 아이콘: Android 런처 아이콘을 `public/icons`의 PNG로 교체(`@capacitor/assets` 또는 sharp 스크립트로 mipmap 생성).
- 서비스 워커는 Capacitor 안에서 등록하지 않는다(`Capacitor.isNativePlatform()` 또는 `location.protocol`/`origin` 판별) — 아티팩트 판별과 같은 자리에서.
- 고정 서명: 매 빌드 서명이 달라지면 업데이트 설치가 실패해 기기 기록을 잃으므로, 이 앱 전용 디버그 키스토어를 생성해 `android/app/debug.keystore`로 커밋하고 `build.gradle`의 debug signingConfig가 그것을 쓰게 한다(공개 저장소에 디버그 키가 있는 것은 개인 학습 앱이라 감수 — Ruling R19).
- `versionCode`는 워크플로에서 `GITHUB_RUN_NUMBER`로 주입(업데이트 설치 가능), `versionName` = package.json version.
- `android.yml`: `on: push: branches: [main]` + `workflow_dispatch`; ubuntu-latest, `actions/setup-java@v4`(temurin 21), Node 24, `npm ci`, `npm run build`, `npx cap sync android`, `cd android && ./gradlew assembleDebug`, 산출물 `app-debug.apk`를 `dohae-<versionName>-<run>.apk`로 이름 바꿔 `softprops/action-gh-release@v2`로 태그 `apk-<run>` 릴리스에 첨부(+ `latest` 프리릴리스 갱신은 선택). permissions `contents: write`.
- 검증: 로컬 `npx cap sync android`가 오류 없이 끝나는 것까지(로컬 Gradle 빌드는 SDK가 없으므로 CI에서). CI 결과는 컨트롤러가 내장 브라우저로 Actions 페이지(공개)를 열어 확인하고, 실패 시 로그를 읽어 고친다.
- 사용자 안내(최종 메시지): 폰에서 Releases 페이지 → APK 내려받기 → "출처를 알 수 없는 앱 설치" 허용 → 설치. PWA는 Chrome에서 주소 열기 → "앱 설치/홈 화면에 추가".
