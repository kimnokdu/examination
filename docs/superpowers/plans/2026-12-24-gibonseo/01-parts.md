# 01 · 화면과 그림 부품 (Task 1~6)

**여섯 묶음은 모두 `feat/textbook`에 들어갔다**(커밋은 `progress.md`). 아래는 무엇을 왜 그렇게 만들었는지의 기록이다. 부품을 고칠 때 먼저 읽는다.

맛보기를 만들며 사본에서 모두 돌려 본 코드다. 여섯 묶음으로 나누었고, 앞 묶음까지만 넣어도 타입 검사와 시험이 통과한다. 묶음마다 코드가 작업 폴더의 `task-N.patch`에 있다. 어느 Task나 방법은 같다. 저장소 루트에서

```bash
PATCH=.superpowers/sdd/gibonseo/task-N.patch
git apply --check $PATCH                                   # 걸리면 여기서 멈추고 보고한다
git apply --include='*__tests__*' --include='*.test.ts' $PATCH
npx vitest run <그 Task의 시험>                              # 실패를 확인한다
git apply --exclude='*__tests__*' --exclude='*.test.ts' $PATCH
```

적용한 뒤 `git diff`를 처음부터 끝까지 읽으며 아래와 견준다. 다른 곳이나 틀린 곳이 있으면 고치지 말고 보고한다. 끝낼 때마다 전체 시험(`npx vitest run --shard=1/3` 처럼 셋으로 나누어 함께), `npx tsc --noEmit -p .`, `npm run build`, `npm run build:embed`가 통과해야 한다.

공통 제약은 `gibonseo.md`의 Global Constraints를 따른다.

---

### Task 1: 글과 식이 줄 끝에서 갈라지지 않게

**Files:**
- Modify: `src/components/parseRich.ts`, `src/components/RichText.tsx`, `src/theme.css`
- Test: `src/components/parseRich.test.ts`

**Interfaces:**
- Produces: `tidy(segs: RichSegment[]): Piece[]` (`Piece = RichSegment | { kind: 'glue'; parts: RichSegment[] }`), `<Rich text plain?>` — 글을 그리되 글자 부분은 `plain`으로 바꿔 그릴 수 있다(기본서의 링크가 쓴다). `<RichText>`는 지금과 같다.

**정한 것**
- 식 뒤의 조사와 문장 부호는 띄어 적어도 식에 붙여 그리고, 한 덩어리(`.glue`)로 묶어 줄 끝에서 갈라지지 않게 한다. 조사가 아닌 낱말은 띄운 채로 둔다.
- 수와 단위 사이는 줄을 바꾸지 않는 빈칸(U+00A0)으로 잇는다. 단위 바로 뒤에 괄호가 오면 괄호 앞에 너비 없는 빈칸(U+200B)을 넣어 좁은 표에서 줄을 바꿀 수 있게 한다. 없으면 `kec-overhead` 카드의 표가 휴대폰에서 옆으로 밀린다.
- 앱의 모든 화면에 적용된다. 문제와 카드의 글은 바꾸지 않는다.

- [ ] **Step 1: 시험만 적용해 실패를 본다.** `npx vitest run src/components/parseRich.test.ts` — `tidy is not a function`
- [ ] **Step 2: 나머지를 적용해 통과를 본다.**
- [ ] **Step 3: 전체 시험, 타입 검사, 빌드 둘.**
- [ ] **Step 4: Commit** `feat: 식과 조사, 수와 단위가 줄 끝에서 갈라지지 않게`

---

### Task 2: 목차와 읽은 기록

**Files:**
- Create: `src/book/outline.json`, `src/book/outline.ts`, `src/book/scope.json`
- Modify: `src/lib/progress.ts`, `src/lib/merge.ts`, `src/store/progressStore.ts`, `src/features/quiz/buildQuestionList.ts`
- Test: `src/book/__tests__/outline.test.ts`, `src/lib/__tests__/progress.test.ts`, `src/lib/__tests__/merge.test.ts`, `src/store/__tests__/progressStore.test.ts`, `src/features/quiz/__tests__/buildQuestionList.test.ts`

**Interfaces:**
- Produces: `outline: Record<SubjectId, BookPart>`, `allPages: PageAt[]`, `pageInfo(id): PageAt | undefined`(id는 `'mc/5-1'` 꼴), `pagesOfCard(conceptId): PageAt[]`; `Progress`에 `read?: Record<string, { on: boolean; at: number }>`, `lastPageId?`, `lastPageAt?`; 저장소의 `setLastPage(id)`, `markRead(id, on)`; 문제 목록의 새 출처 `src=page&id=mc/5-1`.

**정한 것**
- 읽은 표시는 지울 수 있어야 하므로 켜고 끈 값과 시각을 함께 적는다. 합칠 때는 절마다 나중에 바꾼 쪽, 마지막으로 연 절도 나중 쪽을 따른다.
- `read`가 없는 예전 기록은 그대로 쓴다. 깨진 표시는 그것만 버린다. 저장 형식의 `version`은 1 그대로다.
- `outline.test.ts`가 출제기준 198항목이 빠짐없이 들어 있는지, 절 번호가 이어지는지, 요점 카드 35개와 문제 84개가 모두 어느 절엔가 이어져 있는지 본다.

- [ ] **Step 1: 시험만 적용해 실패를 본다.** `npx vitest run src/book src/lib src/store src/features/quiz`
- [ ] **Step 2: 나머지를 적용해 통과를 본다.**
- [ ] **Step 3: 전체 시험, 타입 검사, 빌드 둘.**
- [ ] **Step 4: Commit** `feat: 기본서 목차와 읽은 기록`

---

### Task 3: 움직이는 그림 부품과 회로 기호

**Files:**
- Create: `src/motion/clock.ts`, `useClock.ts`, `useEase.ts`, `TimeBar.tsx`, `Waves.tsx`, `Vectors.tsx`, `Flow.tsx`, `src/visuals/common/symbols.tsx`
- Modify: `src/visuals/Circuit.tsx`(같은 기호를 함께 쓴다)
- Test: `src/motion/__tests__/clock.test.ts`, `src/motion/__tests__/parts.test.tsx`

**Interfaces:**
- Produces: `class Clock { t; phase; subscribe; now; isPlaying; getSpeed }`, `useClock(period, host, autoplay?): Clock`(`host`가 화면에 보일 때만 간다), `useTime(clock)`, `prefersStill()`, `onFrame(job)`, `wake()`; `<TimeBar clock format label?>`, `<Waves clock waves range? turns? height? ticks? label>`, `<Vectors cx cy list>`, `<Flow d at gap? r? color?>`, `useEase(target, seconds?)`; 회로 기호 `Sym`, `Round`, `Wire`, `Nodes`, `Ground`, `Txt`.

**정한 것**
- 한 그림의 3D와 파형은 시계 하나를 함께 본다. 그래서 언제나 같은 순간을 보여 준다.
- 할 일이 없으면 화면 그리기 고리(requestAnimationFrame)를 멈춘다. 배터리를 아낀다.
- 오래 멈췄다 돌아와도 한 번에 0.1초까지만 간다.
- 회로 그림 여섯 장은 보이는 모양이 그대로여야 한다.

- [ ] **Step 1: 시험만 적용해 실패를 본다.** `npx vitest run src/motion`
- [ ] **Step 2: 나머지를 적용해 통과를 본다.** `npx vitest run src/motion src/visuals`
- [ ] **Step 3: 전체 시험, 타입 검사, 빌드 둘.**
- [ ] **Step 4: Commit** `feat: 움직이는 그림의 시계와 파형, 회로 기호 부품`

---

### Task 4: 돌려 보는 3D 무대

**Files:**
- Create: `src/stage/types.ts`, `view.ts`, `kit.ts`, `parts.ts`, `engine.ts`, `Stage.tsx`
- Modify: `package.json`, `package-lock.json`(`three` 0.188, `@types/three`), `vite.config.ts`(묶음 나누기)
- Test: `src/stage/__tests__/stage.test.ts`

**Interfaces:**
- Consumes: `Clock`, `onFrame`, `prefersStill`, `wake` (Task 3)
- Produces: `<Stage scene params clock? view? label aspect? big?>`; 장면 `SceneFactory<P> = (kit: Kit) => Scene3D<P>`, `Scene3D { view; object; update(t, p); labels? }`; `makeKit(readPalette(el))`, 모형 부품(`box struts charge veil ring barMagnet evenly Beads heads helix sagging turned Surface grid dim person tower`, `slottedRing slottedDisc ringShape extrude rod arcPoints V`), 역선(`trace(field, start, o)`, `coulomb(list): Field`, `chargeLines(list, o)`, `PointCharge { q; at }`)

**정한 것**
- 휴대폰 브라우저는 WebGL 장면을 몇 개까지만 열어 준다. 장치 하나로 그린 다음 각 그림의 2D 캔버스에 옮겨 담는다. 장치를 잃으면 0.3초 뒤에 다시 만든다.
- 글 사이에서는 옆으로 끌 때만 돌고, 위아래 쓸기는 글이 넘어간다(`touch-action: pan-y`). 크게 보기에서는 위아래로도 돌고 두 손가락으로 키운다. 화살표 키로도 돌린다.
- 그림이 화면 가까이 왔을 때 만들고, 멀어지면 치운다.
- 열지 못하면 "3D 그림을 열지 못했어요. 아래 설명은 그대로 볼 수 있어요."를 보인다.
- 묶음은 `three`(3D 부품), `book-과목-장`(글과 그림), `scene-과목-장`(장면), 나머지 하나다.

- [ ] **Step 1: 라이브러리를 넣는다.** `package.json`과 `package-lock.json`만 적용하고 `npm ci`. 잠금 파일에 적힌 곳(npm 레지스트리) 말고는 받지 않는다.
- [ ] **Step 2: 시험만 적용해 실패를 본다.** `npx vitest run src/stage`
- [ ] **Step 3: 나머지를 적용해 통과를 본다.**
- [ ] **Step 4: 전체 시험, 타입 검사, 빌드 둘.** 아직 아무도 쓰지 않으므로 앱의 크기가 앞 Task보다 3 KB 넘게 늘면 안 된다.
- [ ] **Step 5: Commit** `feat: 돌려 보는 3D 무대와 모형 부품`

---

### Task 5: 본문, 그림의 틀, 자동 검사, 본보기 절

**Files:**
- Create: `src/book/registry.ts`, `parse.ts`, `Blocks.tsx`, `Viz.tsx`, `FigFrame.tsx`, `FigGuard.tsx`, `Guide.tsx`, `EndSlider.tsx`, `search.ts`, `src/book.css`, `scripts/book-brief.mjs`(이 폴더의 `scope.md`와 `notes.md`를 읽는다)
- Create(맛보기로 쓴 절): `src/book/mc/5/`(5-1절, 그림 4), `src/book/em/1/`(1-3절 그림 2, 1-4절 그림 3, 1-5절 그림 4)
- Modify: `src/main.tsx`(`book.css`), `src/visuals/__tests__/textBoxes.ts`(그림 밖으로 나가 잘리는 도형을 찾는 `edgeProblems`)
- Test: `src/visuals/__tests__/textBoxes.test.tsx`, `src/book/__tests__/`의 `parse.test.tsx`, `search.test.ts`, `Guide.test.tsx`, `FigGuard.test.tsx`, `pages.test.ts`, `figures.*.test.ts`와 도우미(`figureChecks.tsx`, `walk.tsx`, `check.ts`, `chosen.ts`)

**Interfaces:**
- Consumes: `Rich`(Task 1), `pageInfo`(Task 2), `Clock`과 그림 부품(Task 3), `Stage`(Task 4)
- Produces: `hasPage(id)`, `writtenPages`, `loadPage(id)`, `readyPage(id)`, `figure(pageId, name)`; `parsePage(src): Page`, `passages(blocks): Passage[]`; `<Blocks list>`, `<Viz viz>`, `<FigFrame title host?>`, `<FigGuard>`, `<Guide steps at onGo own?>`, `useGuide(n)`, `useGuided(steps): { step, p, change, guide }`; `find(pages, query)`, `loadAll()`

**정한 것**
- 글 형식은 마크다운의 일부에 상자, 그림, 접는 풀이, 검산 줄을 더한 것이다. 라이브러리를 쓰지 않는다. 모르는 표시는 조용히 넘기지 않고 오류로 알린다.
- 저절로 살피는 것
  - 글: 제목이 목차와 같다, 식이 모두 그려진다, 남은 표시가 없다, 부르는 그림과 링크가 있다, 예제의 계산이 맞다, 절의 짜임(글 분량, 그림, 예제, 정리 상자, 그림 앞의 설명)을 갖췄다.
  - 그림: 모든 단계, 버튼(눌러서 새로 나온 버튼도), 막대의 끝값에서 오류와 깨진 값이 없다, 글자가 서로 겹치거나 선에 걸리지 않는다, 도형이 그림 밖으로 나가 잘리지 않는다, 3D 이름표가 처음 자리에서 화면 안에 있다, 장면이 너무 무겁지 않다.
- 장면별 설명이 붙은 그림에서 값을 손으로 바꾸면, 그 장면의 설명 대신 되돌리는 단추가 나온다. 설명과 그림이 어긋나는 일을 막는다.
- `BOOK=em/1 npx vitest run src/book`은 그 장만 살핀다(쓰는 동안 쓴다).
- `book-brief.mjs`는 출제기준 항목, 그림, 이어질 카드와 문제에 더해 `notes.md`의 기호와 절마다의 몫을 지시서에 넣는다. `--ask`를 붙이면 예제의 물음만 뽑는다(검토하는 사람이 풀이를 보지 않고 먼저 푼다).

- [ ] **Step 1: 시험만 적용해 실패를 본다.** `npx vitest run src/book src/visuals/__tests__/textBoxes.test.tsx`
- [ ] **Step 2: 나머지를 적용해 통과를 본다.**
- [ ] **Step 3: 지시서 도구.** `for s in em pw mc cc kec`의 모든 장에서 `node scripts/book-brief.mjs <과목> <장>`이 오류 없이 끝난다.
- [ ] **Step 4: 전체 시험, 타입 검사, 빌드 둘.**
- [ ] **Step 5: Commit** `feat: 기본서의 글과 그림 틀, 자동 검사, 본보기 절`

---

### Task 6: 기본서 화면

**Files:**
- Create: `src/features/book/BookList.tsx`, `BookPage.tsx`, `BookSearchPage.tsx`, `scripts/book-look.mjs`, `scripts/book-scene.mjs`
- Modify: `src/App.tsx`, `src/components/AppShell.tsx`, `src/features/subjects/SubjectsPage.tsx`, `SubjectDetailPage.tsx`, `src/features/home/HomePage.tsx`, `src/features/concept/ConceptPage.tsx`, `.gitignore`
- Test: `src/features/__tests__/book.test.tsx`

**Interfaces:**
- Consumes: Task 2와 Task 5의 모든 것
- Produces: 경로 `#/subjects/:id?t=book|cards`, `#/book/:subjectId/:pageId`(`?at=s2` 소제목으로, `?big=<그림>` 크게 보기), `#/book/search?q=`

**정한 것**
- 사진을 뽑는 도구(`book-look.mjs`)는 접힌 풀이를 펼쳐 찍고, 네 폭(344, 360, 690, 829)에서 넘치는 식과 표를 모두 알려 준다. 그림은 단계, 버튼, 막대의 끝값, 크게 보기를 모두 찍고, 3D 그림은 단계마다 옆과 뒤로 돌린 모습을 한 장에 따로 찍는다. 글이나 코드를 고치기 전에 찍은 사진은 지운다. 볼 상태만 골라 크게 찍을 수도 있다. `book-scene.mjs`는 장면과 셈을 브라우저 없이 node에서 부른다. 막대를 끝까지 훑어 화살표와 이름표의 자리를 재는 데 쓴다.
- 하단 탭은 다섯 개 그대로다. 과목 화면에서 "기본서"와 "요점 카드"를 밑줄 탭으로 고르고, 고르지 않았으면 마지막에 본 쪽을 편다. 쓴 절이 없는 과목은 탭을 보이지 않는다.
- 크게 보기는 주소에 적어 뒤로 가기로 닫힌다. 여닫아도 글의 자리가 그대로다.
- 넓은 화면에서는 글이 왼쪽, 그 글의 그림이 오른쪽에 서서 따라온다. 좁은 화면에서는 한 줄이다.
- 홈에 "이어서 읽기", 요점 카드에 "기본서에서 자세히"가 붙는다.

- [ ] **Step 1: 시험만 적용해 실패를 본다.** `npx vitest run src/features/__tests__/book.test.tsx`
- [ ] **Step 2: 나머지를 적용해 통과를 본다.**
- [ ] **Step 3: 전체 시험, 타입 검사, 빌드 둘.**
- [ ] **Step 4: 브라우저에서 본다.** `node scripts/book-look.mjs mc/5-1`, `--dark`, `page --wide`. 옆으로 넘치는 곳이 없고 콘솔에 오류가 없다.
- [ ] **Step 5: Commit** `feat: 기본서 목차, 절, 찾기 화면`
