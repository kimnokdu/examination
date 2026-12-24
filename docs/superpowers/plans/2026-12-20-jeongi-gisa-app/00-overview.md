# 전기기사 필기 도해노트 — 구현 계획 (개요)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 전기기사 필기 5과목의 빈출 개념 카드·기출 유형 문제·단계별 도해 해설·오답 간격반복·미니 모의고사·통계를 갖춘 React PWA를 만들고, Claude 아티팩트로 게시해 폰·PC에서 기록을 동기화하며 쓴다.

**Architecture:** 콘텐츠(과목별 TS 데이터) / 도해(SVG 컴포넌트 + 순수 수학 헬퍼) / 학습 로직(순수 함수) / 저장(zustand 스토어 + localStorage + Claude db 동기화) / 화면(features)으로 나눈다. 로직·병합·수학은 순수 함수로 TDD, 화면은 Testing Library로 흐름을 검증한다.

**Tech Stack:** Vite, React, TypeScript, react-router-dom(HashRouter), katex, zustand, vite-plugin-pwa, Vitest, @testing-library/react, jsdom.

**Spec:** `docs/superpowers/specs/2026-12-20-jeongi-gisa-pilgi-app-design.md`

## 계획 파일 구성

| 파일 | 작업 |
|---|---|
| `00-overview.md` | 이 문서: 제약, 리뷰 포인트, 파일 지도 |
| `01-foundation.md` | Task 1 프로젝트 기반 · Task 2 콘텐츠 기반 · Task 3 학습 로직 · Task 4 저장·동기화 |
| `02-visuals.md` | Task 5 도해 공통·제어/회로/파형 · Task 6 전자기/기기/송전/접지/이격거리 |
| `03-screens.md` | Task 7 홈·과목·개념 · Task 8 문제 풀이 · Task 9 모의고사 · Task 10 오답노트·통계 |
| `04-content.md` | Task 11~15 과목별 콘텐츠와 검산 테스트 |
| `05-release.md` | Task 16 분량 검증·PWA·빌드·브라우저 확인·아티팩트 게시 |
| `06-mobile.md` | Task 17 아이콘·Pages 배포 워크플로·README · Task 18 안드로이드 앱(Capacitor)과 APK 자동 빌드 |
| `07-figures.md` | Task 19~24 과목별 도해 보강, 글자 배치 검사, 개념 카드의 그림 여러 장 · Task 25 풀이와 맞지 않던 9문항의 새 도해 |
| `08-wide.md` | Task 26 폴드·태블릿·PC의 두 쪽 화면, Task 27~28 두 번 누르기 |
| `09-decisions.md` | 만들면서 대신 정한 것과 바꾸려면 고칠 곳 |

## Global Constraints

- 모든 UI 문구는 한국어.
- Vite `base: './'`, 라우팅은 `HashRouter`. 외부 CDN 사용 금지(모든 의존성 번들).
- 로컬 저장 키: `jg-progress-v1`. 손상 데이터 보관 키: `jg-progress-corrupt-<ts>`.
- 동기화 문서 경로: `data/users/<userId>/progress` (Claude 아티팩트에서 `db`·`user` 사용 가능할 때만).
- 간격반복: 오답 → `{stage:0, dueAt: now+1일}`; stage 0 정답 → `{stage:1, dueAt: now+3일}`; stage 1 정답 → 졸업(`review` 제거); 복습 중 오답 → stage 0, +1일.
- 모의고사: 과목 점수 = 맞힌 수/출제 수×100(소수 첫째 자리 반올림). 과락 = 40 미만. 합격 = 과락 없음 그리고 평균 ≥ 60. 제한시간 = 문항 수 × 90초.
- 정답률 = 마지막 시도가 정답인 문항 수 / 시도한 문항 수(`attempts > 0`인 기록만). 취약 단원 = 시도 2문항 이상 단원 중 하위 3개.
- 병합: 문항 기록은 `lastAt` 큰 쪽, 북마크는 `bookmarkAt` 큰 쪽, 모의고사는 `id` 합집합 최근 20개, 시험일·마지막 개념은 각 변경 시각 큰 쪽.
- KaTeX: UI는 `throwOnError:false, strict:'ignore'`, 테스트는 `throwOnError:true`.
- 문제·해설은 새로 작성(시험지·문제집 원문 복제 금지). 기술기준은 현행 KEC·전기설비기술기준 기준, 개념 카드에 조항 번호 표기.
- zustand 셀렉터는 새 객체/배열을 반환하지 않는다(상태 조각만 선택하고 파생값은 `useMemo`).
- 375px 폭에서 가로 스크롤 없음. 라이트/다크(`prefers-color-scheme`) 모두 읽을 수 있어야 함.
- 설계 대비 확장(이 계획에서 확정): 개념에 `tables?`(암기 표) 필드 추가, 도해 11종(`clearance` 이격거리·높이 도해 추가).

## Review Focus

1. **첫 실행(기록 없음)** — 홈·통계·오답노트가 빈 상태 안내를 보여야 하며 `NaN`·`Infinity`·`undefined` 문구가 보이면 안 된다. → Task 7(홈), Task 10(통계·오답노트)에 테스트.
2. **'확인' 연타** — 같은 문항에서 확인을 두 번 눌러도 시도 1회로만 기록된다. → Task 8 테스트.
3. **복습 도중 목록 변화** — 복습 세션에서 문제가 졸업해도 진행 중인 세션의 문제 목록·순서는 바뀌지 않는다. → Task 8 테스트.
4. **콘텐츠에 없는 문항 ID가 기록에 남음**(문제 삭제·ID 변경 후) — 오답노트·통계·복습이 크래시 없이 무시한다. → Task 8(`buildQuestionList`), Task 10 테스트.
5. **시험일 미설정·지난 날짜·오늘** — 미설정이면 설정 안내, 오늘은 `D-DAY`, 지난 날짜는 `D+n`. → Task 7 `daysUntil`/`formatDday` 테스트.

---

## 파일 지도

```
package.json, tsconfig.json, vite.config.ts, index.html
public/icon.svg
src/
  main.tsx                 진입점: Router, KaTeX CSS, 동기화 시작, SW 등록(아티팩트 밖에서만)
  App.tsx                  라우트 정의
  theme.css                CSS 변수·공통 스타일
  test/setup.ts            jest-dom, cleanup, 스토어·localStorage 초기화
  content/
    types.ts               Subject, Concept, Question, VisualSpec, VisualType, ConceptTable
    subjects.ts            5과목 메타, SUBJECT_ORDER
    index.ts               allConcepts/allQuestions + 조회 함수
    em.ts pw.ts mc.ts cc.ts kec.ts   과목별 concepts, questions
    __tests__/integrity.test.ts      무결성
    __tests__/verify-*.test.ts       과목별 계산 검산
  components/
    richText.ts            parseRich, extractMath
    Tex.tsx                renderTex, <Tex>
    RichText.tsx           <RichText>
    AppShell.tsx TabBar.tsx SyncBadge.tsx AccuracyBar.tsx Stars.tsx SubjectBadge.tsx
  lib/
    progress.ts            Progress/QuestionRecord/MockResult 타입, emptyProgress, parseProgress, isProgressEmpty, DAY
    shuffle.ts             mulberry32, shuffle
    spacedRepetition.ts    applyAnswer, isDue, dueQuestionIds, wrongQuestionIds, bookmarkedQuestionIds
    mockExam.ts            buildMockExam, scoreMock, timeLimitSec, failedSubjects
    stats.ts               accuracyFor, subjectAccuracy, unitAccuracies, weakUnits, progressRatio
    merge.ts               mergeProgress, stableStringify, sameProgress
    date.ts                daysUntil, formatDday, formatDue
  store/
    localBackend.ts        getStorage, loadLocal, saveLocal
    progressStore.ts       createProgressStore, progressStore, useProgress
    claudeSync.ts          startClaudeSync
  visuals/
    types.ts               VisualBaseProps, isFocus
    registry.ts            visualRegistry
    Visual.tsx             <Visual spec override>
    common/                Figure, Slider, Arrow, useSyncedState
    math/                  control.ts field.ts machine.ts rectifier.ts clearance.ts
    Phasor.tsx Circuit.tsx Waveform.tsx StepResponse.tsx Bode.tsx
    ElectricField.tsx MagneticField.tsx TorqueSlip.tsx TransmissionLine.tsx Grounding.tsx Clearance.tsx
  features/
    home/HomePage.tsx
    subjects/SubjectsPage.tsx SubjectDetailPage.tsx
    concept/ConceptPage.tsx
    quiz/buildQuestionList.ts QuestionView.tsx SolutionPanel.tsx QuizSetupPage.tsx QuizRunPage.tsx
    mock/MockExamPage.tsx
    review/ReviewPage.tsx
    stats/StatsPage.tsx
    NotFound.tsx
```

## 실행 순서와 의존

Task 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11~15(서로 독립, 순서 무관) → 16 → 19 → 20 → 21 → 22 → 23 → 24 → 17 → 18 → 25.
각 Task 끝에서 `npm test`가 모두 통과해야 다음으로 넘어간다.
