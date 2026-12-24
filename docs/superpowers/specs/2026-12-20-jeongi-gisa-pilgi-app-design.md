# 전기기사 필기 학습 앱 — 설계 문서

- 작성일: 2026-12-20
- 상태: 확정 (2026-12-20)

## 1. 목적과 성공 기준

**목적.** 전기기사 **필기** 시험을 혼자 준비하는 사람(전공자, 기초 지식 있음)이 시험에 나오는 개념 위주로 공부하고, 기출 유형 문제를 풀고, 그림(도해)이 동반된 해설로 이해를 굳히는 개인 학습 앱.

**사용자가 말한 것**
- 시험에 나오는 문제 위주의 개념, 기출문제, 시각적인 해설
- 혼자 공부하는 용도
- 대상 시험: 필기 / 수준: 전공자·기초 있음 / 5과목 고르게
- 제작 방식: React/Vite PWA / 학습 기록: 폰·PC 동기화

**가정(검토 대상)**
- 문제는 실제 시험지를 그대로 옮기지 않고, 빈출 유형을 바탕으로 새로 작성한다.
- 출제빈도 ★ 표시는 공식 통계가 아니라 빈출 유형에 대한 일반적인 경향을 반영한 학습용 지표다.
- 앱 안에서 문제를 편집하는 기능은 1차 범위에서 제외한다(데이터 파일에 추가).

**성공 기준**
1. 과목 → 단원 → 개념 카드에서 핵심 요약·공식·도해·시험 포인트·함정을 한 화면에 본다.
2. 개념 카드에서 바로 관련 문제를 풀고, 단계별 풀이를 도해와 함께 본다.
3. 틀린 문제가 오답노트에 자동으로 모이고 정해진 간격으로 다시 나온다.
4. 미니 모의고사로 과목별 점수와 과락·합격 여부를 확인한다.
5. 폰과 PC에서 같은 학습 기록을 이어서 본다(Claude 아티팩트로 쓸 때).

## 2. 범위

**포함 (1차)**
- 5과목: 전기자기학 / 전력공학 / 전기기기 / 회로이론 및 제어공학 / 전기설비기술기준(KEC)
- 개념 약 35개, 문제 약 70개 (과목당 개념 6~8, 문제 12~15)
- 인터랙티브 SVG 도해 컴포넌트 10종
- 단원별 연습, 과목 랜덤, 미니 모의고사, 오답노트(간격 반복), 북마크, 통계, 시험일 D-day
- 학습 기록 로컬 저장 + Claude 아티팩트 db 동기화
- PWA(홈 화면 추가·오프라인) — 일반 정적 호스팅에서 사용할 때

**제외 (1차)**
- 실기 시험 콘텐츠
- 앱 내 문제 편집기, 사진/이미지 업로드
- 회원가입·다중 사용자·랭킹
- 실제 기출 원문 수록

## 3. 화면과 학습 흐름

하단 탭 5개. 넓은 화면은 아래 "넓은 화면"을 따른다.

| 탭 | 경로 | 내용 |
|---|---|---|
| 홈 | `#/` | D-day(시험일 설정), 오늘 복습할 오답 수 → 복습 시작, 풀던 모의고사가 있으면 이어서 풀기, 이어서 학습(마지막 본 개념), 과목별 정답률 막대(과락선 40, 합격선 60 표시) |
| 과목 | `#/subjects`, `#/subjects/:subjectId`, `#/concepts/:conceptId` | 과목 목록 → 단원별 개념 목록(★빈도, 학습 여부) → 개념 카드 |
| 문제 | `#/quiz` (모드 선택), `#/quiz/run` | 단원별 연습 / 과목 랜덤 / 미니 모의고사 |
| 오답노트 | `#/review` | 오늘 복습 대상, 전체 오답 목록, 북마크 목록 |
| 통계 | `#/stats` | 과목별·단원별 정답률, 취약 단원 Top 3, 푼 문제 수, 모의고사 기록 |

**개념 카드 구성:** 제목·★빈도 → 핵심 요약(3~5줄) → 공식 박스(KaTeX) → 도해(인터랙티브) → 🎯 시험 포인트 → ⚠️ 함정 → [이 개념 문제 풀기 (n문항)].

**문제 풀이 화면:** 문제(수식 포함) → 보기 ①~④ 선택 → 확인 → 정답/오답 표시 → 해설 패널.
- 해설 패널: 단계별 풀이. "다음 단계"를 누를 때마다 단계 텍스트가 추가되고 도해가 그 단계의 강조 상태로 바뀜 → ⚡ 빠른 풀이 요령 → 관련 개념 카드 링크 → 북마크 토글.
- 연습/랜덤 모드는 문항마다 즉시 해설. 모의고사 모드는 끝까지 푼 뒤 결과 화면에서 문항별 해설로 진입.

**화면 이동:** 새 화면은 맨 위에서 시작한다. 해설에서 관련 개념을 보고 뒤로 돌아오면 풀던 문제, 연 해설 단계, 모의고사 결과와 스크롤 위치가 그대로다. 방문한 화면마다 메모리에 두며(`src/lib/keepState.ts`, 최근 10곳), 앱을 다시 열면 남지 않는다. 풀고 있는 모의고사만 기기에 저장해 다시 열어도 이어서 푼다.

**넓은 화면(펼친 폴드, 태블릿, PC):** 폭 640px 이상이면 가운데를 기준으로 두 쪽으로 나눈다. 기종이 아니라 폭으로 정하고(`theme.css` 와 `src/lib/useWide.ts` 의 폭이 같다), 접거나 펼쳐도 고른 답, 편 해설 단계, 보던 문항은 그대로다.

| 화면 | 왼쪽 | 오른쪽 |
|---|---|---|
| 문제 풀이 | 문제, 보기, 채점 결과, 버튼(고정) | 그림과 단계별 해설. 확인하기 전에는 안내 |
| 개념 카드 | 요약, 공식, 표, 시험 포인트, 함정 | 그림과 "문제 풀기" 버튼(고정) |
| 모의고사 | 남은 시간, 문제, 버튼 | 문항 번호판(고정, 펴 둠) |
| 모의고사 결과 | 고른 문항의 문제와 보기 | 그 문항의 그림과 단계별 해설 |

홈, 과목, 문제, 오답노트, 통계는 카드를 두 칸으로 놓는다. 가로로 든 휴대폰(높이 480px 이하)에서는 메뉴를 왼쪽 세로줄로 옮긴다. 반쯤 접어 세워 두는 모드의 전용 화면은 없다.

좁은 화면과 넓은 화면 모두, 높이가 620px 이상이면 해설을 넘기는 동안 그림이 위에 붙어 있다. 새로 편 단계와 채점 결과가 화면 밖이면 보이는 곳까지만 옮긴다.

**미니 모의고사:** 과목당 5문항 또는 10문항 선택(총 25/50문항), 제한시간 = 문항 수 × 1.5분(실제 시험 100문항 150분 비율). 결과: 과목별 100점 환산 점수, 과락(40점 미만) 과목 표시, 평균, 합격(모든 과목 40점 이상 그리고 평균 60점 이상) 여부.

## 4. 콘텐츠

### 4.1 과목별 1차 개념 목록

| 과목 (id) | 개념 |
|---|---|
| 전기자기학 (`em`) | 쿨롱·가우스 법칙과 전계 / 정전용량과 정전에너지 / 유전체 경계조건·전기영상법 / 비오-사바르·앙페르 법칙 / 자기력·인덕턴스 / 전자유도 / 맥스웰 방정식·전자파 |
| 전력공학 (`pw`) | 선로정수·코로나 / 송전 특성(전압강하·페란티·송전전력) / %Z 고장계산 / 중성점 접지방식 / 이상전압·보호계전 / 배전·역률개선·수용률 / 수력·화력 발전 |
| 전기기기 (`mc`) | 직류기 / 동기발전기 / 변압기 등가회로·효율 / 변압기 결선·병렬운전 / 유도전동기 슬립·비례추이 / 정류회로·전력변환 |
| 회로이론 및 제어공학 (`cc`) | 페이저와 전력 / 공진 / 3상 회로 / 대칭좌표법 / 과도현상 / 전달함수·블록선도 / 2차계 응답 / 안정도·보드선도 |
| 전기설비기술기준 (`kec`) | 전압 구분 / 접지시스템(TN·TT·IT) / 접지도체·보호도체·접지극 / 절연저항·절연내력 / 가공전선 높이 / 지중전선로 / 지지물·전선 안전율 |

### 4.2 데이터 모델 (`src/content/types.ts`)

```ts
type SubjectId = 'em' | 'pw' | 'mc' | 'cc' | 'kec';

interface Subject { id: SubjectId; name: string; short: string; color: string; }

interface VisualSpec {
  type: VisualType;                 // 등록된 도해 종류 (4.3)
  props?: Record<string, unknown>;  // 초기 상태 (모드, 수치 등)
}

interface Concept {
  id: string;            // 'em-gauss'
  subject: SubjectId;
  unit: string;          // 단원명
  title: string;
  frequency: 1 | 2 | 3;  // ★ 개수
  summary: string[];     // 3~5줄, 인라인 수식은 $...$
  formulas: { label: string; tex: string }[];
  visual?: VisualSpec;
  points: string[];      // 시험 포인트
  traps: string[];       // 함정
}

interface SolutionStep {
  text: string;                       // 인라인 수식 $...$, 블록 수식 $$...$$
  highlight?: Record<string, unknown>; // 이 단계에서 도해에 줄 강조/상태 props
}

interface Question {
  id: string;            // 'em-q01'
  subject: SubjectId;
  conceptIds: string[];  // 1개 이상
  stem: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  steps: SolutionStep[]; // 1개 이상
  tip?: string;          // 빠른 풀이 요령
  visual?: VisualSpec;   // 없으면 첫 번째 개념의 도해 사용
  frequency: 1 | 2 | 3;
}
```

과목별 파일: `src/content/{em,pw,mc,cc,kec}.ts` 가 각각 `concepts`, `questions` 배열을 export. `src/content/index.ts` 가 합쳐서 조회 함수(`getConcept`, `questionsByConcept`, `questionsBySubject` 등)를 제공.

### 4.3 도해 컴포넌트 10종 (`src/visuals/`)

공통 인터페이스: `({ ...props, highlight?, interactive? }) => JSX` — SVG 기반, 라이트/다크 테마 대응, 폭 100% 반응형, 슬라이더 등 조작 UI는 도해 아래에 배치.

| type | 쓰임 | 조작 |
|---|---|---|
| `phasor` | 전압·전류 페이저, 전력 삼각형, 3상 벡터, 동기기 벡터도 | 위상각(역률) 슬라이더 |
| `circuit` | RLC 직렬/병렬, 변압기 등가회로, Y-Δ 결선 등 템플릿 회로도 | 소자 강조 |
| `waveform` | 정현파 위상차·실효값, 정류 파형(반파/전파, 점호각 α), 공진 곡선 | 위상차/α/주파수 슬라이더 |
| `electricField` | 점전하 전기력선·등전위면, 평행판, 접지평면 영상전하 | 전하 부호/거리 |
| `magneticField` | 직선도체 자계, 솔레노이드, 평행도선 사이 힘 방향 | 전류 방향/거리 |
| `stepResponse` | 1차계 시정수, 2차계 계단응답(오버슈트·정정) | τ, ζ, ωn 슬라이더 |
| `bode` | 보드선도 이득·위상, 이득여유·위상여유 | 이득 K 슬라이더 |
| `torqueSlip` | 유도전동기 토크-슬립 곡선, 비례추이 | 2차 저항 r₂ / 슬립 슬라이더 |
| `transmissionLine` | 송전선 π 등가회로, 페란티, %Z 고장계산 단선도 | 부하/선로 길이 |
| `grounding` | TN-S·TN-C·TN-C-S·TT·IT 계통도 | 계통 선택 |

등록표 `src/visuals/registry.ts` 가 `type → 컴포넌트`를 매핑하며, 콘텐츠 무결성 테스트가 이 표로 검증한다.

### 4.4 정확성 원칙
- 계산 문제의 정답 수치는 `src/content/__tests__/verify.test.ts` 에서 코드로 재계산해 보기 값과 비교한다.
- 전기설비기술기준은 현행 KEC(한국전기설비규정)·전기설비기술기준 조항 기준으로 작성하고, 개념 카드에 근거 조항 번호를 표기한다(예: KEC 142.3.1).
- 문제·해설 문장은 새로 작성한다(시험지·문제집 원문 복제 금지).

## 5. 학습 로직 (`src/lib/`, 순수 함수)

### 5.1 문항 기록
```ts
interface QuestionRecord {
  attempts: number;
  correct: number;
  lastResult: 'correct' | 'wrong';
  lastAt: number;               // epoch ms
  review?: { stage: 0 | 1; dueAt: number }; // 오답노트에 있을 때만
  bookmarked?: boolean;
  bookmarkAt?: number;          // 북마크 변경 시각(동기화 병합용)
}
```

### 5.2 오답 간격 반복 (`spacedRepetition.ts`)
- 오답 발생(어떤 모드든): `review = { stage: 0, dueAt: now + 1일 }`.
- 복습에서 정답: stage 0 → stage 1 (`+3일`), stage 1 → **졸업**(`review` 제거).
- 복습에서 오답: stage 0, `+1일`로 리셋.
- 즉 1일·3일 복습을 연속 2회 맞히면 졸업.
- 복습 대상: `review.dueAt <= now`. 기한 전 문항도 오답노트 전체 목록에서 직접 풀 수 있고, 이때 결과도 같은 규칙을 적용한다.
- 날짜 기준은 "로컬 자정"이 아니라 경과 시간(ms)으로 단순화한다. 화면의 표시는 달력 날짜로 센다: 내일이면 "1일 후", 오늘 안이면 "오늘 17:30부터".
- 기기 시계가 늦어져도 새 기록의 `lastAt` 은 앞 기록보다 뒤다(`stampAfter`). 그래야 병합할 때 새 기록이 이긴다.

### 5.3 모의고사 판정 (`mockExam.ts`)
- 과목 점수 = 맞힌 수 / 출제 수 × 100 (소수 첫째 자리 반올림).
- 과락 = 과목 점수 < 40. 합격 = 과락 과목 없음 그리고 평균 ≥ 60.
- 출제: 과목별 문항을 무작위로 N개(문항이 부족하면 있는 만큼). 난수는 주입 가능하게 해서 테스트에서 고정.
- 결과 `MockResult { id, at, perSubject: {subject, correct, total, score}[], average, passed, durationSec }` 를 최근 20개까지 보관.

### 5.4 통계 (`stats.ts`)
- 정답률 = 마지막 시도가 정답인 문항 수 / 시도한 문항 수 (현재 실력 반영).
- 단원 정답률도 같은 방식. 취약 단원 = 시도 문항이 2개 이상이고 틀린 문항이 있는 단원 중 정답률 하위 3개.
- 진도 = 시도한 문항 수 / 전체 문항 수.

## 6. 기술 구조

- Vite + React(설치 시점 최신 안정판) + TypeScript, `react-router-dom` HashRouter, `katex`, `zustand`, `vite-plugin-pwa`, 테스트 `vitest` + `@testing-library/react`.
- Vite `base: './'` (어느 경로에 올려도 동작, 아티팩트 포함). 모든 의존성은 번들에 포함(CDN 사용 안 함).
- 스타일: CSS 변수 기반 단일 테마 파일 + 컴포넌트별 CSS, `prefers-color-scheme` 다크 모드.

```
src/
  content/   types.ts, index.ts, em.ts, pw.ts, mc.ts, cc.ts, kec.ts, __tests__/
  visuals/   registry.ts, Phasor.tsx, Circuit.tsx, Waveform.tsx, ElectricField.tsx,
             MagneticField.tsx, StepResponse.tsx, Bode.tsx, TorqueSlip.tsx,
             TransmissionLine.tsx, Grounding.tsx, common/ (축·슬라이더·화살표)
  lib/       spacedRepetition.ts, mockExam.ts, stats.ts, merge.ts, shuffle.ts, __tests__/
  store/     progressStore.ts (zustand), localBackend.ts, claudeSync.ts
  components/ Math.tsx (KaTeX 렌더), RichText.tsx ($...$ 파싱), TabBar.tsx, ...
  features/  home/, subjects/, concept/, quiz/, review/, stats/
  App.tsx, main.tsx, theme.css
```

### 6.1 학습 기록 저장과 동기화
```ts
interface Progress {
  version: 1;
  records: Record<string, QuestionRecord>; // questionId → 기록
  mockHistory: MockResult[];               // 최근 20개
  examDate?: string; examDateAt?: number;  // 'YYYY-MM-DD', 변경 시각
  lastConceptId?: string; lastConceptAt?: number;
  updatedAt: number;
}
```
- **로컬:** 변경 즉시 `localStorage['jg-progress-v1']` 에 저장. 앱 시작 시 로컬 값으로 즉시 화면 표시.
- **동기화 (Claude 아티팩트에서만):** `window.claude?.use('db')` 와 `use('user')` 가 모두 성공하면 활성화. 문서 경로 `data/users/<userId>/progress` (본인 전용 영역).
  - 시작 시 원격 문서를 구독(`onSnapshot`). 캐시가 아닌(`fromCache === false`) 스냅샷을 받으면 로컬과 **병합**해 상태 갱신.
  - 로컬 변경 시 2초 디바운스 후(화면이 가려지면 바로) 원격 문서를 새로 읽어(`get`) 병합한 결과를 `set`. 다른 기기가 그사이에 쓴 기록을 덮어쓰지 않기 위해서다. 한 번에 하나의 쓰기만, 내용이 바뀐 경우에만.
  - 쓰기가 실패하면 30초 뒤에 한 번씩 다시 시도한다. 구독이 끊기면 그 실행에서는 더 쓰지 않고 로컬 모드로 둔다.
  - 원격 응답이 10초 안에 없거나 오류면 로컬 모드로 계속(재시도는 다음 앱 실행 시). 원격 문서가 없다고 해서 시작 데이터를 쓰지 않는다 — 로컬 기록이 있을 때만 쓴다.
- **병합 규칙 (`merge.ts`, 순수 함수):**
  - 문항 기록: `lastAt` 이 더 큰 쪽 채택. 북마크는 `bookmarkAt` 이 더 큰 쪽.
  - 모의고사: `id` 기준 합집합, `at` 내림차순 최근 20개.
  - 시험일·마지막 개념: 각각의 변경 시각이 더 큰 쪽.
  - 변경 시각이 같으면 원격 문서의 값을 쓴다. 두 기기가 서로의 값을 번갈아 덮어쓰지 않는다.
- 화면 상단에 작은 동기화 상태 표시: "동기화됨 / 기기에만 저장 / 동기화 중". "동기화됨"은 보내지 않은 기록이 하나도 없을 때만 보인다.
- PWA 서비스워커는 Claude 아티팩트 안에서는 등록하지 않는다(`window.claude` 존재 시 생략). 새 버전은 새로고침해도 잃을 것이 없을 때 바로 적용하고, 문제를 푸는 중이거나 뒤로 가면 되살릴 화면이 있으면 다음에 앱을 열 때 적용한다.

## 7. 배포
- `npm run build` → `dist/` 정적 파일.
- 기본 사용 경로: `dist/` 를 **본인만 볼 수 있는 Claude 아티팩트**로 게시(다중 파일), 페이지에 `db`·`user` 기능 선언.
- 선택: GitHub Pages·Netlify 등 정적 호스팅에 같은 `dist/` 업로드(이 경우 기록은 기기 저장 + PWA 오프라인).

## 8. 오류 처리
- 콘텐츠 오류(존재하지 않는 개념/문항 경로): "찾을 수 없음" 화면과 과목 목록으로 돌아가는 링크.
- 수식 렌더 오류: KaTeX `throwOnError: false` 로 원문 표시(테스트에서는 오류를 실패로 잡음).
- 저장 실패(localStorage 용량·차단): 메모리 상태로 계속하고 상태 표시에 "저장 안 됨". 저장 공간이 가득 차 쓰지 못해도 저장된 기록은 읽어서 보여 준다.
- 저장된 데이터가 손상/버전 불일치: 손상 데이터는 `jg-progress-corrupt-<ts>` 로 옮겨 두고 빈 기록으로 시작.

## 9. 테스트
- **단위(Vitest):** `spacedRepetition`, `mockExam`, `stats`, `merge`, `shuffle`(시드 고정), RichText 파서. 동기화는 문서 하나를 함께 쓰는 두 기기로 시험한다(`claudeSync.devices.test.ts`).
- **콘텐츠 무결성:** ID 고유, `answer` 범위, 보기 4개 서로 다름, `conceptIds` 존재, 개념마다 문제 1개 이상, 과목별 개념 6개 이상·문제 12개 이상, `visual.type` 등록 여부, 모든 수식(`$...$`, `$$...$$`, formulas.tex)이 KaTeX `throwOnError: true` 로 렌더 가능. 과목마다 정답 번호가 한쪽으로 쏠리거나 주기적으로 반복되지 않고, `index.html` 의 소개에 적힌 개수가 실제와 같다. 문항 수는 시험에 고정하지 않는다.
- **계산 검산:** 계산형 문항의 정답 수치를 코드로 재계산.
- **컴포넌트:** 문제 풀이 흐름(선택 → 확인 → 해설 단계 진행), 도해 10종이 오류 없이 렌더(스모크).
- **브라우저 확인:** 개발 서버에서 홈 → 개념 카드 → 문제 → 해설 단계 → 오답노트 → 모의고사 결과까지 직접 조작, 모바일 폭(375px)과 폴드 크기(접었을 때 344×882, 펼쳤을 때 690×829와 829×690), 가로로 든 휴대폰(740×360) 확인.
