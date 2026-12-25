# 전기기사 필기 기본서 — 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. 이 스킬이 없는 곳(클라우드)에서는 `progress.md`와 `02-content.md`의 흐름을 그대로 따른다.

**Goal:** 필기 출제기준 5과목 전 범위(29장 190절)를 처음부터 풀어 쓴 기본서를 앱에 넣는다. 절마다 손으로 돌려 보는 3D나 움직이는 그림이 있고, 과목이 완성되는 대로 아티팩트와 휴대폰 앱에 반영한다.

**Architecture:** 절마다 마크다운 파일 하나, 그림마다 컴포넌트 하나를 장 폴더에 모으고 파일 찾기(glob)로 잇는다. 그림은 시계(`motion/`)와 3D 무대(`stage/`)를 함께 쓰고, 셈은 순수 함수로 빼서 시험한다. 내용은 장마다 다른 에이전트가 쓰고, 쓰지 않은 에이전트가 식과 그림을 다시 풀어 검토한다.

**Tech Stack:** 지금 앱(Vite, React, TypeScript, KaTeX, zustand, Vitest)에 three.js 0.188(MIT)을 더한다.

**Spec:** `docs/superpowers/specs/2026-12-24-gibonseo-design.md`

## 계획 파일 구성

| 파일 | 내용 |
|---|---|
| `progress.md` | **먼저 볼 것.** 어디까지 했는지, 이어받는 법, 정한 것 |
| `gibonseo.md` | 이 문서: 제약, 살펴볼 곳, 파일 지도 |
| `01-parts.md` | Task 1~6 화면과 그림 부품 |
| `02-content.md` | Task 7~82 내용. 묶음, 차례, 검토와 반영 방법 |
| `writer.md`, `reviewer.md` | 쓰는 에이전트와 검토하는 에이전트의 지침 |
| `notes.md` | 과목마다의 기호와 말, 절마다의 몫. `scripts/book-brief.mjs`가 읽어 지시서에 넣는다 |
| `outline.md` | 사람이 읽는 전체 목차(그림 목록 포함). `src/book/outline.json` 과 같다 |
| `scope.md` | 한국산업인력공단 필기 출제기준(2027.1.1~2029.12.31) |

## Global Constraints

지금 앱의 제약(`2026-12-20-jeongi-gisa-app/00-overview.md`의 Global Constraints)을 모두 이어받고, 아래를 더한다.

- 사진을 넣지 않는다. 설비는 3D와 그림으로 직접 그린다. 외부 파일(모형, 그림, 글꼴)을 받지 않는다.
- 출제기준 198개 세부항목이 모두 어느 절엔가 들어 있어야 한다. 목차는 `outline.json` 한 곳에서만 바꾼다.
- 절마다 글 3,500자 이상, 그림 2개 이상(하나는 3D이거나 움직이는 것), 새로 만든 예제 2개 이상, `시험`과 `함정` 상자. 숫자를 묻는 예제에는 `@check`.
- 다른 책, 강의, 시험지의 글과 그림을 옮기지 않는다. 확인할 수 없는 출제 이력을 쓰지 않는다.
- 그림은 셈으로 그린다. 방향은 오른손 좌표계의 벡터곱으로 정한다. 실제와 다르게 그린 곳은 그림 아래에 밝힌다.
- 3D 장면은 삼각형 15만 개, 물체 500개까지. WebGL 장치는 앱 전체에 하나만 둔다.
- 기기에서 "동작 줄이기"를 켜면 그림은 멈춘 채로 시작하고, 화면 밖의 그림은 멈춘다.
- 기호와 말은 `notes.md`의 과목별 줄을 따른다. 요점 카드와 문제가 쓰는 기호와 같다.
- 내용을 쓰는 에이전트는 맡은 장의 폴더만 만진다. 두 에이전트가 같은 파일을 만지지 않는다.
- 장마다 묶음(chunk) 둘(글과 그림, 3D 장면)로 나눈다. 한 묶음은 2 MB를 넘지 않는다(서비스 워커가 저장하는 한도).

## Review Focus

1. **3D를 그리지 못하는 기기** — 3D 자리에 "3D 그림을 열지 못했어요"가 나오고 글과 다른 그림은 그대로 쓸 수 있다. → Task 4 `stage.test.ts`, Task 6 브라우저 확인.
2. **그림 하나가 잘못되거나 받지 못함** — 그 자리에만 안내와 "다시 열기"가 나오고 글은 남는다. → Task 5 `FigGuard.test.tsx`.
3. **인터넷 없이 받지 않은 장을 엶** — "글을 불러오지 못했어요"와 "다시 불러오기". → Task 6 `book.test.tsx`.
4. **예전 기록과 합치기** — `read` 가 없는 기록, 깨진 표시, 두 기기에서 서로 다르게 고친 표시가 있어도 다른 기록을 잃지 않는다. → Task 2 `merge.test.ts`, `progress.test.ts`.
5. **없는 절과 아직 쓰지 않은 절의 주소** — 찾을 수 없다는 화면이 나오고, 목차에는 "준비 중"으로 보인다. → Task 6 `book.test.tsx`.

---

## 파일 지도

```
src/
  book/
    outline.json outline.ts      목차(29장 190절, 출제기준·그림·카드·문제 이음)
    scope.json                   출제기준 세부항목 이름(시험에서만 쓴다)
    registry.ts                  장 폴더의 글과 그림을 찾아 필요할 때 불러온다
    parse.ts Blocks.tsx          글 형식을 읽고 그린다
    FigFrame.tsx FigGuard.tsx    그림의 틀(크게 보기), 잘못된 그림을 막는 틀
    Guide.tsx EndSlider.tsx Viz.tsx   장면별 설명, 끝값 막대, 앱에 있던 도해
    search.ts                    찾기
    <과목>/<장>/                  절의 글(1-3.md), 그림(이름.tsx), 장면(이름.scene.ts), 셈(이름.math.ts)과 시험
    __tests__/                   글과 그림을 저절로 살피는 시험
  motion/                        그림의 시계, 시간 막대, 파형, 벡터, 흐름
  stage/                         3D 무대: 장치, 돌려 보기, 모형 부품
  visuals/common/symbols.tsx     회로 기호(앱의 회로 그림도 함께 쓴다)
  features/book/                 목차, 절, 찾기 화면
  book.css
scripts/
  book-brief.mjs                 맡은 절의 지시서를 만든다
  book-look.mjs                  절의 글과 그림의 모든 상태를 사진으로 남긴다
  book-scene.mjs                 3D 장면과 셈을 node에서 부른다(막대를 훑는 셈)
```
