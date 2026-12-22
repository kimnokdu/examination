# 04 · 과목별 콘텐츠 (Task 11~15)

공통 제약은 `00-overview.md`의 Global Constraints를 따른다. 다섯 Task는 서로 독립이다.

**콘텐츠 작성 규칙 (모든 과목 공통)**
- 형식은 `01-foundation.md` Task 2 Step 6의 `em-gauss`/`em-q01` 예시를 따른다.
- 개념: 요약 3~5줄, 공식은 표에 적힌 것 전부, `points` 2~4개, `traps` 1~3개. 기술기준 개념은 `ref`(조항)와 필요 시 `tables`.
- 문항: 문제는 새로 쓴 문장. 보기 4개는 표의 "정답"과 "오답 보기" 그대로(순서는 정답 위치가 과목 안에서 고르게 섞이도록 배치). `steps` 2~4개: 공식 선택 → 대입 → 결과(→ 함정 짚기). 각 단계 `highlight`에는 해당 도해의 focus 키(02-visuals.md)를 넣어 단계마다 강조가 바뀌게 한다. `tip`은 시험장에서 쓰는 한 줄 요령.
- 수식은 `$...$`, 백슬래시는 TS 문자열에서 `\\`로 이스케이프.
- 계산형 문항은 해당 과목 검산 테스트(`src/content/__tests__/verify-<과목>.test.ts`)에 계산식과 정답 보기 문자열을 함께 고정한다.
- 각 Task 끝에서 `npm test`(무결성 + 검산) 통과 후 커밋.

검산 테스트 공통 헬퍼 — `src/content/__tests__/verifyHelpers.ts`
```ts
import { expect } from 'vitest';
import { getQuestion } from '../index';

/** 정답 보기가 기대 문자열을 포함하는지 확인하고 문항을 돌려준다 */
export function expectAnswer(id: string, contains: string) {
  const q = getQuestion(id);
  expect(q, id).toBeDefined();
  expect(q!.choices[q!.answer], id).toContain(contains);
  return q!;
}
```

---

### Task 11: 전기자기학 (`em`)

**Files:** Modify `src/content/em.ts` · Create `src/content/__tests__/verify-em.test.ts`, `src/content/__tests__/verifyHelpers.ts`

**개념 7개**

| id | 단원 | 제목 | ★ | 공식 | 도해 |
|---|---|---|---|---|---|
| em-gauss | 정전계 | 쿨롱·가우스 법칙과 전계 | 3 | (Task 2 시드) | electricField pointCharges |
| em-capacitance | 정전용량 | 정전용량과 정전에너지 | 3 | 평행판 $C=\varepsilon S/d$, 고립구 $C=4\pi\varepsilon a$, 동심구 $C=4\pi\varepsilon\frac{ab}{b-a}$, 동축 $C=\frac{2\pi\varepsilon}{\ln(b/a)}$[F/m], $W=\frac12CV^2=\frac{Q^2}{2C}$, 정전흡인력 $f=\frac{\varepsilon E^2}{2}=\frac{\sigma^2}{2\varepsilon}$[N/m²] | electricField parallelPlate |
| em-image | 유전체·영상법 | 유전체 경계조건·전기영상법 | 2 | $E_1\sin\theta_1=E_2\sin\theta_2$, $D_1\cos\theta_1=D_2\cos\theta_2$, $\frac{\tan\theta_1}{\tan\theta_2}=\frac{\varepsilon_1}{\varepsilon_2}$, 접지평면 $F=\frac{Q^2}{16\pi\varepsilon_0 d^2}$, 접지구 영상전하 $Q'=-\frac{a}{d}Q$ (위치 $a^2/d$) | electricField image |
| em-biot | 정자계 | 비오-사바르·앙페르 법칙 | 3 | 무한직선 $H=\frac{I}{2\pi r}$, 원형코일 중심 $H=\frac{NI}{2a}$, 솔레노이드 $H=nI$, 환상솔레노이드 $H=\frac{NI}{2\pi r}$, 비오-사바르 $dH=\frac{I\,dl\sin\theta}{4\pi r^2}$ | magneticField wire |
| em-inductance | 인덕턴스 | 자기력·인덕턴스 | 3 | 평행도선 $F=\frac{\mu_0I_1I_2}{2\pi r}=\frac{2I_1I_2}{r}\times10^{-7}$[N/m], 환상솔레노이드 $L=\frac{\mu SN^2}{l}$, $M=k\sqrt{L_1L_2}$, $L=L_1+L_2\pm2M$, $W=\frac12LI^2$, $F=BIl\sin\theta$ | magneticField parallelWires |
| em-induction | 전자유도 | 전자유도 | 2 | $e=-N\frac{d\Phi}{dt}$, $e=Blv\sin\theta$, 표피두께 $\delta=\sqrt{\frac{2}{\omega\mu\sigma}}=\frac{1}{\sqrt{\pi f\mu\sigma}}$ | magneticField movingConductor |
| em-wave | 전자파 | 맥스웰 방정식·전자파 | 2 | $\nabla\times\mathbf H=\mathbf J+\frac{\partial\mathbf D}{\partial t}$, $\nabla\times\mathbf E=-\frac{\partial\mathbf B}{\partial t}$, $\nabla\cdot\mathbf D=\rho$, $\nabla\cdot\mathbf B=0$, $\eta=\sqrt{\mu/\varepsilon}\approx120\pi\sqrt{\mu_s/\varepsilon_s}$, $v=\frac{3\times10^8}{\sqrt{\varepsilon_s\mu_s}}$, $\mathbf P=\mathbf E\times\mathbf H$ | waveform phase (phaseDeg 0, labels E,H) |

포인트·함정 핵심(반드시 포함): 도체 내부 E=0·전위 일정 / 평행판 d·S 변화 / 유전체 경계 법선 D 연속·접선 E 연속, ε 큰 쪽으로 전기력선이 법선에서 멀어짐 / 영상력은 항상 흡인력, 분모 16 / 원형코일은 2a, 직선은 2πr / 같은 방향 전류는 흡인 / 렌츠 법칙(−부호) / 주파수↑ 표피두께↓ / 변위전류는 전속밀도의 시간 변화 / 자유공간 η₀=377Ω.

**문항 15개**

| id | 개념 | 문제 요지 | 정답 | 오답 보기 |
|---|---|---|---|---|
| em-q01 | gauss | $Q_1=2\mu$C, $Q_2=8\mu$C, 3 m 사이 힘 | 0.016 N | 0.048 N / 0.16 N / 0.0053 N |
| em-q02 | gauss | 무한 선전하 $\lambda=2\times10^{-8}$ C/m, 1 m 점 전계 | 360 V/m | 180 V/m / 720 V/m / 36 V/m |
| em-q03 | gauss | 반지름 a 도체구(전하 Q) 내부 전계·전위 | $E=0$, $V=\frac{Q}{4\pi\varepsilon_0a}$ | $E=0, V=0$ / $E=\frac{Q}{4\pi\varepsilon_0a^2}, V=0$ / $E=\frac{Q}{4\pi\varepsilon_0r^2}, V=\frac{Q}{4\pi\varepsilon_0r}$ |
| em-q04 | capacitance | 평행판 간격 2배·면적 1/2 → C | 1/4배 | 1/2배 / 1배 / 4배 |
| em-q05 | capacitance | 2 μF에 100 V 충전 시 정전에너지 | 0.01 J | 0.02 J / 0.1 J / 0.005 J |
| em-q06 | image | 접지 무한평면에서 1 m, $Q=1\mu$C 에 작용하는 힘 | $2.25\times10^{-3}$ N, 흡인력 | $2.25\times10^{-3}$ N, 반발력 / $9\times10^{-3}$ N, 흡인력 / $4.5\times10^{-3}$ N, 흡인력 |
| em-q07 | image | $\varepsilon_1=2\varepsilon_0\to\varepsilon_2=6\varepsilon_0$, 입사각 30°(법선 기준) → 굴절각 | 60° | 30° / 45° / 90° |
| em-q08 | biot | 무한직선 10 A, 0.5 m 점 자계 | 3.18 AT/m | 6.37 AT/m / 1.59 AT/m / 31.8 AT/m |
| em-q09 | biot | 반지름 0.1 m, 10회, 2 A 원형코일 중심 자계 | 100 AT/m | 50 AT/m / 200 AT/m / 31.8 AT/m |
| em-q10 | inductance | 간격 1 m 평행도선, 같은 방향 10 A씩 → 단위길이당 힘 | $2\times10^{-5}$ N/m, 흡인력 | $2\times10^{-5}$ N/m, 반발력 / $2\times10^{-7}$ N/m, 흡인력 / $4\pi\times10^{-5}$ N/m, 흡인력 |
| em-q11 | inductance | $L_1=4$ mH, $L_2=9$ mH, $k=0.5$ 가동접속 합성 | 19 mH | 13 mH / 7 mH / 16 mH |
| em-q12 | induction | B=0.5 Wb/m², l=0.4 m, v=10 m/s 직각 운동 기전력 | 2 V | 4 V / 0.2 V / 20 V |
| em-q13 | induction | 주파수 4배 → 표피두께 | 1/2배 | 1/4배 / 2배 / 4배 |
| em-q14 | wave | $\varepsilon_s=4,\mu_s=1$ 매질의 전파속도·고유임피던스 | $1.5\times10^8$ m/s, $60\pi$ Ω | $1.5\times10^8$ m/s, $240\pi$ Ω / $3\times10^8$ m/s, $120\pi$ Ω / $0.75\times10^8$ m/s, $30\pi$ Ω |
| em-q15 | wave | $\partial\mathbf D/\partial t$ 의 의미 | 변위전류밀도 | 전도전류밀도 / 자화전류밀도 / 대류전류밀도 |

`src/content/__tests__/verify-em.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { expectAnswer } from './verifyHelpers';

const k = 9e9;

describe('전기자기학 검산', () => {
  it('em-q01 쿨롱 힘', () => {
    expect((k * 2e-6 * 8e-6) / 3 ** 2).toBeCloseTo(0.016, 9);
    expectAnswer('em-q01', '0.016 N');
  });
  it('em-q02 선전하 전계 λ/(2πε0 r) = 2kλ/r', () => {
    expect((2 * k * 2e-8) / 1).toBeCloseTo(360, 9);
    expectAnswer('em-q02', '360');
  });
  it('em-q04 C ∝ S/d', () => {
    expect(0.5 / 2).toBe(0.25);
    expectAnswer('em-q04', '1/4');
  });
  it('em-q05 정전에너지', () => {
    expect(0.5 * 2e-6 * 100 ** 2).toBeCloseTo(0.01, 12);
    expectAnswer('em-q05', '0.01 J');
  });
  it('em-q06 영상력 Q²/(16πε0 d²) = kQ²/(4d²)', () => {
    expect((k * 1e-12) / (4 * 1)).toBeCloseTo(2.25e-3, 12);
    expectAnswer('em-q06', '흡인력');
    expectAnswer('em-q06', '2.25');
  });
  it('em-q07 굴절각', () => {
    const t2 = Math.atan(Math.tan(Math.PI / 6) * (6 / 2)) * 180 / Math.PI;
    expect(t2).toBeCloseTo(60, 9);
    expectAnswer('em-q07', '60°');
  });
  it('em-q08 직선전류 자계', () => {
    expect(10 / (2 * Math.PI * 0.5)).toBeCloseTo(3.18, 2);
    expectAnswer('em-q08', '3.18');
  });
  it('em-q09 원형코일 중심', () => {
    expect((10 * 2) / (2 * 0.1)).toBeCloseTo(100, 9);
    expectAnswer('em-q09', '100 AT/m');
  });
  it('em-q10 평행도선 힘', () => {
    expect(((2 * 10 * 10) / 1) * 1e-7).toBeCloseTo(2e-5, 15);
    expectAnswer('em-q10', '흡인력');
  });
  it('em-q11 가동접속', () => {
    expect(4 + 9 + 2 * 0.5 * Math.sqrt(4 * 9)).toBe(19);
    expectAnswer('em-q11', '19 mH');
  });
  it('em-q12 e = Blv', () => {
    expect(0.5 * 0.4 * 10).toBeCloseTo(2, 12);
    expectAnswer('em-q12', '2 V');
  });
  it('em-q13 δ ∝ 1/√f', () => {
    expect(1 / Math.sqrt(4)).toBe(0.5);
    expectAnswer('em-q13', '1/2');
  });
  it('em-q14 속도·임피던스', () => {
    expect(3e8 / Math.sqrt(4)).toBe(1.5e8);
    expect(120 / Math.sqrt(4)).toBe(60);
    expectAnswer('em-q14', '60\\pi');
  });
});
```

- [ ] Step 1: `verifyHelpers.ts`·`verify-em.test.ts` 작성 → `npm test -- verify-em` 실행, 아직 없는 문항 때문에 FAIL 확인
- [ ] Step 2: `em.ts`에 개념 6개(em-gauss 외)·문항 12개(q04~q15, q02·q03은 시드에 없으면 추가) 작성
- [ ] Step 3: `npm test` → PASS
- [ ] Step 4: `npm run dev`로 개념 카드 7개와 문항 몇 개의 해설 단계 강조가 바뀌는지 확인
- [ ] Step 5: `git add -A && git commit -m "content: 전기자기학 개념 7·문항 15"`

---

### Task 12: 전력공학 (`pw`)

**Files:** Modify `src/content/pw.ts` · Create `src/content/__tests__/verify-pw.test.ts`

**개념 7개**

| id | 단원 | 제목 | ★ | 공식 | 도해 |
|---|---|---|---|---|---|
| pw-line | 선로정수 | 선로정수·코로나 | 3 | $L=0.05+0.4605\log_{10}\frac{D}{r}$[mH/km], $C=\frac{0.02413}{\log_{10}(D/r)}$[μF/km], $D_e=\sqrt[3]{D_1D_2D_3}$, 코로나 임계전압 $E_0=24.3\,m_0m_1\delta d\log_{10}\frac{D}{r}$[kV] | transmissionLine pi |
| pw-transmission | 송전특성 | 송전 특성 | 3 | $e\approx\sqrt3I(R\cos\theta+X\sin\theta)$, $\varepsilon=\frac{V_s-V_r}{V_r}\times100$, $P=\frac{V_sV_r}{X}\sin\delta$ | transmissionLine ferranti |
| pw-fault | 고장계산 | %Z 고장계산 | 3 | $\%Z=\frac{I_nZ}{E}\times100=\frac{PZ}{10V^2}$ (P[kVA], V[kV]), $I_s=\frac{100}{\%Z}I_n$, $P_s=\frac{100}{\%Z}P_n$, $I_n=\frac{P_n}{\sqrt3V}$ | transmissionLine fault |
| pw-neutral | 중성점 접지 | 중성점 접지방식 | 2 | 소호리액터 $\omega L=\frac{1}{3\omega C}$, 비접지 1선 지락 시 건전상 대지전압 $\sqrt3$배 | phasor groundFault |
| pw-protection | 보호 | 이상전압·보호계전 | 3 | (표) 피뢰기 구비조건, 가공지선·매설지선 역할, 계전기 종류와 용도 | 없음 (`tables` 사용) |
| pw-distribution | 배전 | 배전·역률개선·수용률 | 3 | $Q_c=P(\tan\theta_1-\tan\theta_2)$, 수용률 $=\frac{최대수용전력}{설비용량}\times100$, 부등률 $=\frac{\sum 개별최대}{합성최대}$, 부하율 $=\frac{평균}{최대}\times100$, $P_l=\frac{P^2R}{V^2\cos^2\theta}$ | phasor power (angleDeg 53.13, improveDeg 36.87) |
| pw-generation | 발전 | 수력·화력 발전 | 2 | $P=9.8QH\eta$[kW], $\eta=\frac{860W}{BH}\times100$ | 없음 (`tables`: 랭킨 사이클 순서) |

포인트·함정 핵심: 복도체 → L↓ C↑ 코로나↓ 송전용량↑ / 연가 목적(선로정수 평형·유도장해 경감·직렬공진 방지) / 수평 배치 $D_e=\sqrt[3]2D$ / 전압강하 공식의 cos·sin 위치 / 페란티 원인=정전용량, 대책=분로리액터 / %Z 단위 kVA·kV / 직접접지: 건전상 전압상승 최소·지락전류 큼 / 피뢰기 제한전압은 낮을수록 좋음 / 변압기 내부고장=비율차동 / 전압 n배 → 손실 1/n² / 부등률 ≥ 1.

**문항 16개**

| id | 개념 | 문제 요지 | 정답 | 오답 보기 |
|---|---|---|---|---|
| pw-q01 | line | 수평 일직선 간격 2 m 3상 선로 등가선간거리 | 2.52 m | 2 m / 2.83 m / 4 m |
| pw-q02 | line | 복도체 사용 효과가 **아닌** 것 | 인덕턴스 증가 | 코로나 임계전압 상승 / 정전용량 증가 / 송전용량 증가 |
| pw-q03 | transmission | R=10 Ω, X=20 Ω, 100 A, 역률 0.8(지상) 3상 전압강하 | 3,464 V | 3,810 V / 2,000 V / 6,000 V |
| pw-q04 | transmission | $V_s=V_r=154$ kV, X=50 Ω, δ=30° 송전전력 | 237 MW | 474 MW / 411 MW / 137 MW |
| pw-q05 | transmission | 페란티 현상의 원인과 대책 | 선로 정전용량, 분로리액터 | 선로 인덕턴스, 직렬콘덴서 / 부하 역률 저하, 전력용 콘덴서 / 코로나, 복도체 |
| pw-q06 | fault | 10 MVA, %Z=5% 변압기 2차 단락용량 | 200 MVA | 50 MVA / 100 MVA / 500 MVA |
| pw-q07 | fault | 22.9 kV, 기준 10 MVA, 합성 %Z=10% 단락전류 | 2.52 kA | 25.2 kA / 4.37 kA / 1.46 kA |
| pw-q08 | fault | 154 kV, Z=20 Ω, 기준 100 MVA → %Z | 8.43 % | 84.3 % / 0.843 % / 4.87 % |
| pw-q09 | neutral | 비접지 계통 1선 지락 시 건전상 대지전압 | $\sqrt3$배 | 1배 / $\sqrt2$배 / 3배 |
| pw-q10 | neutral | 소호리액터 인덕턴스(C: 1선 대지 정전용량) | $\frac{1}{3\omega^2C}$ | $\frac{1}{\omega^2C}$ / $\frac{3}{\omega^2C}$ / $\frac{1}{3\omega C}$ |
| pw-q11 | protection | 피뢰기 구비조건이 **아닌** 것 | 제한전압이 높을 것 | 충격방전개시전압이 낮을 것 / 상용주파 방전개시전압이 높을 것 / 속류 차단능력이 클 것 |
| pw-q12 | protection | 변압기 내부고장 보호에 가장 적합한 계전기 | 비율차동계전기 | 거리계전기 / 과전압계전기 / 방향지락계전기 |
| pw-q13 | distribution | 300 kW, 역률 0.6 → 0.8 콘덴서 용량 | 175 kVA | 225 kVA / 100 kVA / 400 kVA |
| pw-q14 | distribution | 최대 50·30·20 kW, 합성 최대 80 kW 부등률 | 1.25 | 0.8 / 1.5 / 2.0 |
| pw-q15 | distribution | 같은 전력·역률에서 송전전압 2배 → 선로손실 | 1/4배 | 1/2배 / 2배 / 4배 |
| pw-q16 | generation | 유량 20 m³/s, 낙차 50 m, 효율 0.8 수력 출력 | 7,840 kW | 9,800 kW / 6,272 kW / 78,400 kW |

`src/content/__tests__/verify-pw.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { expectAnswer } from './verifyHelpers';

describe('전력공학 검산', () => {
  it('pw-q01 등가선간거리', () => {
    expect(Math.cbrt(2 * 2 * 4)).toBeCloseTo(2.52, 2);
    expectAnswer('pw-q01', '2.52 m');
  });
  it('pw-q03 전압강하', () => {
    expect(Math.sqrt(3) * 100 * (10 * 0.8 + 20 * 0.6)).toBeCloseTo(3464.1, 1);
    expectAnswer('pw-q03', '3,464 V');
  });
  it('pw-q04 송전전력', () => {
    expect(((154 * 154) / 50) * Math.sin(Math.PI / 6)).toBeCloseTo(237.16, 2);
    expectAnswer('pw-q04', '237 MW');
  });
  it('pw-q06 단락용량', () => {
    expect((100 / 5) * 10).toBe(200);
    expectAnswer('pw-q06', '200 MVA');
  });
  it('pw-q07 단락전류', () => {
    const In = 10e6 / (Math.sqrt(3) * 22.9e3);
    expect((100 / 10) * In / 1000).toBeCloseTo(2.52, 2);
    expectAnswer('pw-q07', '2.52 kA');
  });
  it('pw-q08 %Z 환산', () => {
    expect((100_000 * 20) / (10 * 154 ** 2)).toBeCloseTo(8.43, 2);
    expectAnswer('pw-q08', '8.43');
  });
  it('pw-q13 콘덴서 용량', () => {
    const tan = (pf: number) => Math.sqrt(1 - pf * pf) / pf;
    expect(300 * (tan(0.6) - tan(0.8))).toBeCloseTo(175, 9);
    expectAnswer('pw-q13', '175 kVA');
  });
  it('pw-q14 부등률', () => {
    expect((50 + 30 + 20) / 80).toBe(1.25);
    expectAnswer('pw-q14', '1.25');
  });
  it('pw-q15 손실 ∝ 1/V²', () => {
    expect(1 / 2 ** 2).toBe(0.25);
    expectAnswer('pw-q15', '1/4');
  });
  it('pw-q16 수력 출력', () => {
    expect(9.8 * 20 * 50 * 0.8).toBeCloseTo(7840, 9);
    expectAnswer('pw-q16', '7,840 kW');
  });
});
```

`pw-protection` 표(`tables`) 예: `피뢰기 구비조건`(항목 | 조건): 충격방전개시전압 | 낮을 것 · 상용주파 방전개시전압 | 높을 것 · 제한전압 | 낮을 것 · 속류 차단능력 | 클 것. `보호계전기`(계전기 | 용도): 과전류(OCR) | 단락·과부하 · 거리(임피던스) | 송전선 단락 · 비율차동 | 변압기·발전기 내부고장 · 방향지락(DGR) | 비접지 계통 지락 선택 · 부흐홀츠 | 변압기 내부 아크·가스. `pw-generation` 표: 랭킨 사이클 순서 `급수펌프 → 보일러 → 과열기 → 터빈 → 복수기`, 재생(터빈 추기로 급수 가열)·재열(터빈 중간 증기 재가열) 비교.

- [ ] Step 1: `verify-pw.test.ts` 작성 → FAIL 확인
- [ ] Step 2: `pw.ts`에 개념 7·문항 16 작성
- [ ] Step 3: `npm test` → PASS
- [ ] Step 4: `git add -A && git commit -m "content: 전력공학 개념 7·문항 16"`

---

### Task 13: 전기기기 (`mc`)

**Files:** Modify `src/content/mc.ts` · Create `src/content/__tests__/verify-mc.test.ts`

**개념 6개**

| id | 단원 | 제목 | ★ | 공식 | 도해 |
|---|---|---|---|---|---|
| mc-dc | 직류기 | 직류기 | 3 | $E=\frac{pZ\phi N}{60a}$ (중권 $a=p$, 파권 $a=2$), $T=\frac{pZ\phi I_a}{2\pi a}$, $T=9.55\frac{P}{N}$[N·m] $=0.975\frac{P}{N}$[kg·m], 발전기 $V=E-I_aR_a$, 전동기 $N=K\frac{V-I_aR_a}{\phi}$ | circuit dcShunt |
| mc-sync | 동기기 | 동기발전기 | 3 | $N_s=\frac{120f}{p}$, 단락비 $K_s=\frac{I_{f0}}{I_{fs}}=\frac{1}{Z_s[\text{pu}]}=\frac{100}{\%Z_s}$, $P=\frac{EV}{X_s}\sin\delta$ (1상) | phasor syncGen |
| mc-transformer | 변압기 | 변압기 등가회로·효율 | 3 | $a=\frac{N_1}{N_2}=\frac{V_1}{V_2}=\frac{I_2}{I_1}$, $r_2'=a^2r_2$, $\varepsilon=p\cos\theta+q\sin\theta$, 최대효율 $P_i=m^2P_c\Rightarrow m=\sqrt{P_i/P_c}$, $\eta=\frac{mP\cos\theta}{mP\cos\theta+P_i+m^2P_c}$ | circuit transformerEq |
| mc-connection | 변압기 | 변압기 결선·병렬운전 | 3 | V결선 출력 $\sqrt3P_1$, 이용률 $\frac{\sqrt3}{2}=86.6\%$, 출력비 $\frac{\sqrt3}{3}=57.7\%$ | circuit wyeDelta |
| mc-induction | 유도기 | 유도전동기 | 3 | $s=\frac{N_s-N}{N_s}$, $P_2:P_{c2}:P_o=1:s:(1-s)$, $\eta_2=1-s$, $T\propto V^2$, 비례추이 $\frac{r_2}{s}$ 일정 | torqueSlip |
| mc-rectifier | 전력변환 | 정류회로·전력변환 | 2 | 단상반파 $E_d=0.45E$, 단상전파 $0.9E$, 3상반파 $1.17E$, 3상전파 $1.35E$, 위상제어 단상전파 $0.9E\frac{1+\cos\alpha}{2}$, 3상전파 $1.35E\cos\alpha$ | waveform rectifier (full) |

포인트·함정 핵심: 직권 전동기 무부하(벨트) 운전 금지 → 위험속도 / 분권 전동기 계자 단선 위험 / 단락비 큰 기계 = 동기임피던스↓·전압변동률↓·안정도↑·무겁고 비쌈 / 병렬운전 조건(기전력 크기·위상·주파수·파형) / 2차→1차 환산은 $a^2$ / 철손=동손일 때 최대효율 / Δ-Y 30° 각변위, Δ-Δ와 Δ-Y 병렬 불가 / 비례추이: 최대토크 크기 불변, 기동토크↑ / PIV 단상전파(중간탭) $2\sqrt2E$ / 인버터 DC→AC, 컨버터 AC→DC, 초퍼 DC→DC, 사이클로컨버터 AC→AC.

**문항 17개**

| id | 개념 | 문제 요지 | 정답 | 오답 보기 |
|---|---|---|---|---|
| mc-q01 | dc | 4극 중권, Z=500, φ=0.01 Wb, 1200 rpm 유기기전력 | 100 V | 200 V / 50 V / 400 V |
| mc-q02 | dc | 출력 10 kW, 1000 rpm 전동기 토크 | 95.5 N·m | 9.75 N·m / 955 N·m / 0.955 N·m |
| mc-q03 | dc | 직권 전동기 벨트 운전을 피하는 이유 | 벨트가 벗겨지면 무부하가 되어 위험속도에 이른다 | 기동토크가 부족하다 / 역회전할 수 있다 / 정류가 불량해진다 |
| mc-q04 | sync | 60 Hz 4극 동기속도 | 1,800 rpm | 1,200 rpm / 3,600 rpm / 900 rpm |
| mc-q05 | sync | %Zs = 80 % 동기발전기 단락비 | 1.25 | 0.8 / 1.5 / 0.0125 |
| mc-q06 | sync | 단락비가 큰 동기기의 특징이 **아닌** 것 | 전압변동률이 크다 | 동기임피던스가 작다 / 안정도가 높다 / 기계가 크고 무겁다 |
| mc-q07 | transformer | 권수비 30, 2차 저항 0.02 Ω → 1차 환산 | 18 Ω | 0.6 Ω / 1.8 Ω / $2.2\times10^{-5}$ Ω |
| mc-q08 | transformer | p=2 %, q=3 %, 역률 0.8(지상) 전압변동률 | 3.4 % | 3.6 % / 5.0 % / 4.2 % |
| mc-q09 | transformer | 철손 500 W, 전부하 동손 2,000 W → 최대효율 부하 | 1/2 부하 | 1/4 부하 / 3/4 부하 / 전부하 |
| mc-q10 | connection | 100 kVA 단상 3대 Δ 운전 중 1대 고장 → V결선 출력 | 173.2 kVA | 200 kVA / 100 kVA / 300 kVA |
| mc-q11 | connection | 병렬운전이 불가능한 결선 조합 | Δ-Δ와 Δ-Y | Δ-Δ와 Y-Y / Δ-Y와 Δ-Y / Y-Δ와 Y-Δ |
| mc-q12 | induction | 60 Hz 4극, 1,710 rpm 슬립 | 5 % | 3 % / 10 % / 95 % |
| mc-q13 | induction | 2차 입력 10 kW, 슬립 4 % → 기계적 출력 | 9.6 kW | 10.4 kW / 0.4 kW / 9.0 kW |
| mc-q14 | induction | 최대토크 슬립 0.2, 2차 저항 3배 → 최대토크 슬립과 크기 | 0.6, 최대토크는 변하지 않는다 | 0.6, 최대토크 3배 / 0.067, 최대토크는 변하지 않는다 / 0.2, 최대토크 3배 |
| mc-q15 | rectifier | 단상 전파정류(저항부하), 교류 100 V → 직류 평균 | 90 V | 45 V / 117 V / 135 V |
| mc-q16 | rectifier | 3상 전파, 선간 200 V, 점호각 60° → 직류 평균 | 135 V | 270 V / 117 V / 234 V |
| mc-q17 | rectifier | 직류를 교류로 바꾸는 장치 | 인버터 | 컨버터 / 초퍼 / 사이클로컨버터 |

`src/content/__tests__/verify-mc.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { expectAnswer } from './verifyHelpers';
import { inductionTorque, maxTorqueSlip } from '../../visuals/math/machine';

describe('전기기기 검산', () => {
  it('mc-q01 E = pZφN/60a (중권 a=p)', () => {
    expect((4 * 500 * 0.01 * 1200) / (60 * 4)).toBe(100);
    expectAnswer('mc-q01', '100 V');
  });
  it('mc-q02 T = P/ω', () => {
    expect(10_000 / ((2 * Math.PI * 1000) / 60)).toBeCloseTo(95.5, 1);
    expectAnswer('mc-q02', '95.5 N·m');
  });
  it('mc-q04 Ns = 120f/p', () => {
    expect((120 * 60) / 4).toBe(1800);
    expectAnswer('mc-q04', '1,800 rpm');
  });
  it('mc-q05 단락비 = 100/%Zs', () => {
    expect(100 / 80).toBe(1.25);
    expectAnswer('mc-q05', '1.25');
  });
  it('mc-q07 a² r2', () => {
    expect(30 ** 2 * 0.02).toBeCloseTo(18, 9);
    expectAnswer('mc-q07', '18 Ω');
  });
  it('mc-q08 ε = p cosθ + q sinθ', () => {
    expect(2 * 0.8 + 3 * 0.6).toBeCloseTo(3.4, 9);
    expectAnswer('mc-q08', '3.4 %');
  });
  it('mc-q09 m = √(Pi/Pc)', () => {
    expect(Math.sqrt(500 / 2000)).toBe(0.5);
    expectAnswer('mc-q09', '1/2');
  });
  it('mc-q10 V결선', () => {
    expect(Math.sqrt(3) * 100).toBeCloseTo(173.2, 1);
    expectAnswer('mc-q10', '173.2 kVA');
  });
  it('mc-q12 슬립', () => {
    expect((1800 - 1710) / 1800).toBeCloseTo(0.05, 12);
    expectAnswer('mc-q12', '5 %');
  });
  it('mc-q13 Po = (1−s)P2', () => {
    expect((1 - 0.04) * 10).toBeCloseTo(9.6, 12);
    expectAnswer('mc-q13', '9.6 kW');
  });
  it('mc-q14 비례추이', () => {
    expect(maxTorqueSlip(0.6) / maxTorqueSlip(0.2)).toBeCloseTo(3, 12);
    expect(inductionTorque(0.6, 0.6)).toBeCloseTo(inductionTorque(0.2, 0.2), 12);
    expectAnswer('mc-q14', '변하지 않는다');
    expectAnswer('mc-q14', '0.6');
  });
  it('mc-q15 0.9E', () => {
    expect(0.9 * 100).toBe(90);
    expectAnswer('mc-q15', '90 V');
  });
  it('mc-q16 1.35E cosα', () => {
    expect(1.35 * 200 * Math.cos(Math.PI / 3)).toBeCloseTo(135, 9);
    expectAnswer('mc-q16', '135 V');
  });
});
```

- [ ] Step 1: `verify-mc.test.ts` 작성 → FAIL 확인
- [ ] Step 2: `mc.ts`에 개념 6·문항 17 작성
- [ ] Step 3: `npm test` → PASS
- [ ] Step 4: `git add -A && git commit -m "content: 전기기기 개념 6·문항 17"`

---

### Task 14: 회로이론 및 제어공학 (`cc`)

**Files:** Modify `src/content/cc.ts` · Create `src/content/__tests__/verify-cc.test.ts`

**개념 8개**

| id | 단원 | 제목 | ★ | 공식 | 도해 |
|---|---|---|---|---|---|
| cc-phasor | 교류회로 | 페이저와 전력 | 3 | $V=\frac{V_m}{\sqrt2}$, $V_{av}=\frac{2V_m}{\pi}$, $P=VI\cos\theta$, $Q=VI\sin\theta$, $S=\sqrt{P^2+Q^2}$, $\cos\theta=\frac{R}{|Z|}$, 최대전력 전달 $Z_L=\overline{Z_g}$ | phasor vi |
| cc-resonance | 교류회로 | 공진 | 3 | $f_0=\frac{1}{2\pi\sqrt{LC}}$, 직렬 $Q=\frac1R\sqrt{\frac LC}=\frac{\omega_0L}{R}$, 병렬 $Q=R\sqrt{\frac CL}$, 대역폭 $\frac{f_0}{Q}$ | waveform resonance |
| cc-threephase | 다상교류 | 3상 회로 | 3 | Y: $V_L=\sqrt3V_p\angle30^\circ$, $I_L=I_p$ / Δ: $I_L=\sqrt3I_p$, $V_L=V_p$, $P=\sqrt3V_LI_L\cos\theta$, $Z_Y=\frac{Z_\Delta}{3}$, 2전력계법 $P=W_1+W_2$, $Q=\sqrt3(W_1-W_2)$ | phasor threePhase |
| cc-symmetric | 대칭좌표법 | 대칭좌표법 | 2 | $a=1\angle120^\circ=-\frac12+j\frac{\sqrt3}{2}$, $1+a+a^2=0$, $V_0=\frac13(V_a+V_b+V_c)$, $V_1=\frac13(V_a+aV_b+a^2V_c)$, $V_2=\frac13(V_a+a^2V_b+aV_c)$, $I_g=\frac{3E}{Z_0+Z_1+Z_2}$ | phasor threePhase (showOperator) |
| cc-transient | 과도현상 | 과도현상 | 3 | RL: $i=\frac ER(1-e^{-\frac RLt})$, $\tau=\frac LR$ / RC: $i=\frac ERe^{-\frac{t}{RC}}$, $\tau=RC$, RLC 진동 조건 $R^2<\frac{4L}{C}$ | stepResponse order 1 |
| cc-transfer | 제어 기초 | 전달함수·블록선도 | 3 | 폐루프 $\frac{G}{1+GH}$, 최종값 $\lim_{s\to0}sF(s)$, 초기값 $\lim_{s\to\infty}sF(s)$, $\mathcal L[e^{-at}]=\frac{1}{s+a}$, $\mathcal L[\sin\omega t]=\frac{\omega}{s^2+\omega^2}$ | 없음 (`tables`: 라플라스 변환표) |
| cc-second | 제어 응답 | 2차계 응답 | 3 | $G=\frac{\omega_n^2}{s^2+2\zeta\omega_ns+\omega_n^2}$, $M_p=e^{-\zeta\pi/\sqrt{1-\zeta^2}}$, $\omega_d=\omega_n\sqrt{1-\zeta^2}$ | stepResponse order 2 |
| cc-stability | 안정도 | 안정도·보드선도 | 3 | 루스: 1열 부호변화 수 = 우반평면 근 수, $GM=20\log\frac{1}{|GH(j\omega_{pc})|}$, $PM=180^\circ+\angle GH(j\omega_{gc})$, 적분요소 $-20$ dB/dec | bode type1third |

포인트·함정 핵심: 위상차는 전압 위상 − 전류 위상 / 직렬공진 시 Z=R 최소·전류 최대 / Δ→Y 1/3, 같은 Z면 Δ 소비전력이 Y의 3배 / 1선 지락 분자 3E / 시정수 63.2 % / 부궤환 분모 + / 최종값 정리는 안정할 때만 / ζ 값으로 제동 판별(0<ζ<1 부족) / ζ=0.707 → Mp 4.3 % / 루스 표에서 K 범위 구하기.

**문항 19개**

| id | 개념 | 문제 요지 | 정답 | 오답 보기 |
|---|---|---|---|---|
| cc-q01 | phasor | $v=100\sqrt2\sin(\omega t+30^\circ)$, $i=10\sqrt2\sin(\omega t-30^\circ)$ 유효전력 | 500 W | 866 W / 1,000 W / 707 W |
| cc-q02 | phasor | $Z=6+j8$ Ω 에 100 V 인가 → 유효전력 | 600 W | 800 W / 1,000 W / 480 W |
| cc-q03 | phasor | 전원 내부 임피던스 $R+jX$, 최대전력 전달 부하 | $R-jX$ | $R+jX$ / $R$ / $\sqrt{R^2+X^2}$ |
| cc-q04 | resonance | L=10 mH, C=1 μF 직렬공진 주파수 | 1.59 kHz | 159 Hz / 15.9 kHz / 10 kHz |
| cc-q05 | resonance | R=10 Ω, L=10 mH, C=1 μF 직렬회로 선택도 Q | 10 | 1 / 100 / 0.1 |
| cc-q06 | threephase | 선간 200 V 평형 Y부하, 1상 $6+j8$ Ω 소비전력 | 2,400 W | 4,000 W / 7,200 W / 1,386 W |
| cc-q07 | threephase | 2전력계법 $W_1=500$ W, $W_2=300$ W → 무효전력 | 346 var | 200 var / 800 var / 600 var |
| cc-q08 | threephase | 상 임피던스 30 Ω Δ부하의 Y 등가 | 10 Ω | 90 Ω / 30 Ω / 17.3 Ω |
| cc-q09 | symmetric | 1선 지락 고장전류 | $\frac{3E}{Z_0+Z_1+Z_2}$ | $\frac{E}{Z_0+Z_1+Z_2}$ / $\frac{3E}{Z_1+Z_2}$ / $\frac{E}{3Z_1}$ |
| cc-q10 | symmetric | 벡터 연산자 $a^2$ 의 값 | $-\frac12-j\frac{\sqrt3}{2}$ | $-\frac12+j\frac{\sqrt3}{2}$ / $\frac12-j\frac{\sqrt3}{2}$ / $1$ |
| cc-q11 | transient | R=10 Ω, L=0.5 H 시정수 | 0.05 s | 5 s / 20 s / 0.5 s |
| cc-q12 | transient | R=1 kΩ, C=10 μF 시정수와 t=τ 충전 전압 비율 | 10 ms, 63.2 % | 10 ms, 36.8 % / 0.1 s, 63.2 % / 1 ms, 63.2 % |
| cc-q13 | transfer | $G=\frac{10}{s+1}$, $H=1$ 부궤환 폐루프 | $\frac{10}{s+11}$ | $\frac{10}{s+1}$ / $\frac{10}{s+9}$ / $\frac{s+1}{s+11}$ |
| cc-q14 | transfer | $F(s)=\frac{5}{s(s+2)}$ 최종값 | 2.5 | 5 / 0 / ∞ |
| cc-q15 | second | $\frac{16}{s^2+4s+16}$ 의 $\omega_n$, $\zeta$ | $\omega_n=4$, $\zeta=0.5$ | $\omega_n=16$, $\zeta=0.125$ / $\omega_n=4$, $\zeta=1$ / $\omega_n=2$, $\zeta=1$ |
| cc-q16 | second | $\zeta=0.5$ 최대 오버슈트 | 16.3 % | 4.3 % / 30 % / 50 % |
| cc-q17 | stability | $s^3+2s^2+3s+K=0$ 안정 범위 | $0<K<6$ | $K>6$ / $0<K<3$ / $K<0$ |
| cc-q18 | stability | $G(j\omega)=\frac{10}{j\omega}$ 이득 기울기와 ω=10 에서 이득 | −20 dB/dec, 0 dB | −20 dB/dec, 20 dB / −40 dB/dec, 0 dB / +20 dB/dec, 0 dB |
| cc-q19 | stability | $GH=\frac{2}{s(s+1)(s+2)}$ 이득여유 | 9.54 dB | 6.02 dB / 3.52 dB / 20 dB |

`src/content/__tests__/verify-cc.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { expectAnswer } from './verifyHelpers';
import { overshoot, gainMarginDb } from '../../visuals/math/control';

describe('회로이론·제어공학 검산', () => {
  it('cc-q01 P = VI cosθ', () => {
    expect(100 * 10 * Math.cos(Math.PI / 3)).toBeCloseTo(500, 9);
    expectAnswer('cc-q01', '500 W');
  });
  it('cc-q02 P = I²R', () => {
    const I = 100 / Math.hypot(6, 8);
    expect(I * I * 6).toBeCloseTo(600, 9);
    expectAnswer('cc-q02', '600 W');
  });
  it('cc-q04 f0', () => {
    expect(1 / (2 * Math.PI * Math.sqrt(10e-3 * 1e-6))).toBeCloseTo(1591.5, 1);
    expectAnswer('cc-q04', '1.59 kHz');
  });
  it('cc-q05 Q = (1/R)√(L/C)', () => {
    expect((1 / 10) * Math.sqrt(10e-3 / 1e-6)).toBeCloseTo(10, 9);
    expectAnswer('cc-q05', '10');
  });
  it('cc-q06 3상 Y 전력', () => {
    const I = 200 / Math.sqrt(3) / 10;
    expect(3 * I * I * 6).toBeCloseTo(2400, 9);
    expectAnswer('cc-q06', '2,400 W');
  });
  it('cc-q07 Q = √3(W1−W2)', () => {
    expect(Math.sqrt(3) * (500 - 300)).toBeCloseTo(346.4, 1);
    expectAnswer('cc-q07', '346 var');
  });
  it('cc-q08 Z_Y = Z_Δ/3', () => {
    expect(30 / 3).toBe(10);
    expectAnswer('cc-q08', '10 Ω');
  });
  it('cc-q11 τ = L/R', () => {
    expect(0.5 / 10).toBe(0.05);
    expectAnswer('cc-q11', '0.05 s');
  });
  it('cc-q12 τ = RC', () => {
    expect(1e3 * 10e-6).toBeCloseTo(0.01, 12);
    expect(1 - Math.exp(-1)).toBeCloseTo(0.632, 3);
    expectAnswer('cc-q12', '10 ms, 63.2 %');
  });
  it('cc-q14 최종값', () => {
    expect(5 / 2).toBe(2.5);
    expectAnswer('cc-q14', '2.5');
  });
  it('cc-q15 ωn, ζ', () => {
    const wn = Math.sqrt(16);
    expect(wn).toBe(4);
    expect(4 / (2 * wn)).toBe(0.5);
  });
  it('cc-q16 Mp', () => {
    expect(overshoot(0.5) * 100).toBeCloseTo(16.3, 1);
    expectAnswer('cc-q16', '16.3 %');
  });
  it('cc-q17 루스: 3열 (2·3 − K)/2 > 0, K > 0', () => {
    expect((2 * 3 - 6) / 2).toBe(0);
    expectAnswer('cc-q17', '0<K<6');
  });
  it('cc-q19 GM: 2/(s(s+1)(s+2)) = 1/(s(1+s)(1+0.5s))', () => {
    expect(gainMarginDb(1, 1, 0.5)).toBeCloseTo(9.54, 2);
    expectAnswer('cc-q19', '9.54 dB');
  });
});
```

- [ ] Step 1: `verify-cc.test.ts` 작성 → FAIL 확인
- [ ] Step 2: `cc.ts`에 개념 8·문항 19 작성 (`cc-transfer` 표: 라플라스 변환표 $\delta(t)\to1$, $u(t)\to\frac1s$, $t\to\frac1{s^2}$, $e^{-at}\to\frac1{s+a}$, $\sin\omega t\to\frac{\omega}{s^2+\omega^2}$, $\cos\omega t\to\frac{s}{s^2+\omega^2}$)
- [ ] Step 3: `npm test` → PASS
- [ ] Step 4: `git add -A && git commit -m "content: 회로이론·제어공학 개념 8·문항 19"`

---

### Task 15: 전기설비기술기준 (`kec`)

**Files:** Modify `src/content/kec.ts` · Create `src/content/__tests__/verify-kec.test.ts`

> 2026-12-22: 아래 표는 처음 계획이다. 현행 조문(KEC 공고 제2025-227호, 2026-01-05 시행)과 다시 대조한 결과가 `07-figures.md` Task 23 Step 0 에 있고, 서로 다르면 그쪽이 맞다.

**개념 7개** (모두 `ref` 필수)

| id | 단원 | 제목 | ★ | ref | 핵심 내용 (표·공식) | 도해 |
|---|---|---|---|---|---|---|
| kec-voltage | 총칙 | 전압의 구분과 전선 식별 | 3 | KEC 111.1, 121.2 | 표: 저압 AC 1 kV 이하·DC 1.5 kV 이하 / 고압 AC 1 kV 초과 7 kV 이하·DC 1.5 kV 초과 7 kV 이하 / 특고압 7 kV 초과. 표: 상별 색상 L1 갈색, L2 흑색, L3 회색, N 청색, 보호도체 녹색-노란색 | 없음 |
| kec-earthing-system | 접지시스템 | 접지계통(TN·TT·IT) | 3 | KEC 203.1 | 문자 의미(제1문자 T 대지 직접/I 비접지·임피던스, 제2문자 T 노출도전부 독립 접지/N 전원 접지점 접속, S 분리·C 겸용 PEN), 계통별 특징 표 | grounding TN-S |
| kec-earthing-conductor | 접지시스템 | 접지도체·보호도체·접지극 | 3 | KEC 142.2, 142.3 | 접지극 매설 지하 0.75 m 이상, 철주 따라 시설 시 금속체에서 1 m 이상(밑면 0.3 m 이상 깊이 매설 제외) / 접지도체 구리 6 mm²·철 50 mm²(큰 고장전류 안 흐를 때), 피뢰시스템 접속 시 구리 16 mm²·철 50 mm² / 고압·특고압용 6 mm² 이상 연동선 / 사람 접촉 우려 시 지하 0.75 m~지표상 2 m 합성수지관 등 보호 / 보호도체: $S\le16\to S$, $16<S\le35\to16$, $S>35\to S/2$ | grounding TT (showDepth) |
| kec-insulation | 전로의 절연 | 절연저항·절연내력 | 3 | 기술기준 제52조, KEC 132 | 표1 절연저항: SELV·PELV DC 250 V 0.5 MΩ / FELV·500 V 이하 DC 500 V 1.0 MΩ / 500 V 초과 DC 1,000 V 1.0 MΩ. 표2 절연내력(10분): 7 kV 이하 1.5배(최저 500 V) / 7 kV 초과 25 kV 이하 중성점 다중접지 0.92배 / 7 kV 초과 60 kV 이하 1.25배(최저 10.5 kV) / 60 kV 초과 중성점 비접지 1.25배 / 60 kV 초과 중성점 접지 1.1배(최저 75 kV) / 60 kV 초과 중성점 직접접지 0.72배 / 170 kV 초과 직접접지(발·변전소) 0.64배. 측정 곤란 시 누설전류 1 mA 이하 | 없음 |
| kec-overhead | 가공전선로 | 가공전선의 높이 | 3 | KEC 222.7, 332.5, 333.7 | 저·고압: 도로 횡단 6 m, 철도·궤도 횡단 레일면 6.5 m, 횡단보도교 노면 3.5 m, 기타 5 m / 특고압: 35 kV 이하 5 m, 35~160 kV 6 m(산지 5 m), 160 kV 초과 6 m + 10 kV 단수마다 0.12 m | clearance overhead |
| kec-underground | 지중전선로 | 지중전선로 | 2 | KEC 334.1, 334.6 | 케이블 사용, 관로식·암거식·직접매설식 / 직접매설: 중량물 압력 우려 1.0 m 이상, 기타 0.6 m 이상 / 관로식 1.0 m 이상(압력 우려 없으면 0.6 m) / 지중약전류전선과 이격 저·고압 0.3 m, 특고압 0.6 m 이하이면 격벽 | clearance underground |
| kec-support | 가공전선로 | 지지물·지선·전선 안전율 | 2 | KEC 331.7, 331.11, 332.4 | 지지물 기초 안전율 2 이상(이상 시 상정하중 철탑 1.33) / 지선 안전율 2.5 이상, 허용 인장하중 최저 4.31 kN, 소선 3가닥 이상·지름 2.6 mm 이상, 도로 횡단 지선 높이 5 m / 고압 가공전선 안전율 경동선·내열동합금선 2.2, 기타 2.5 / 전주 매설: 전장 15 m 이하 전장×1/6 이상, 15 m 초과 2.5 m 이상 | 없음 |

함정 핵심: 구 기준(저압 AC 600 V·DC 750 V)과 혼동 / TN-C는 PEN 겸용, TT는 설비측 독립 접지극 / 접지도체 6·16·50 숫자 구분 / 다중접지 0.92배 vs 비접지 1.25배 / 저압 절연전선 횡단보도교 3 m 예외 / 특고압 산지 5 m 기준 / 지선 2.5 vs 지지물 기초 2.

**문항 17개**

| id | 개념 | 문제 요지 | 정답 | 오답 보기 |
|---|---|---|---|---|
| kec-q01 | voltage | KEC 저압의 범위 | 교류 1 kV 이하, 직류 1.5 kV 이하 | 교류 600 V 이하, 직류 750 V 이하 / 교류 1.5 kV 이하, 직류 1 kV 이하 / 교류 7 kV 이하, 직류 7 kV 이하 |
| kec-q02 | voltage | 특고압의 기준 | 7 kV 초과 | 1 kV 초과 / 22.9 kV 이상 / 35 kV 초과 |
| kec-q03 | voltage | 상별 전선 색상 중 L2 | 흑색 | 갈색 / 회색 / 청색 |
| kec-q04 | earthing-system | TN-C 계통의 특징 | 계통 전체에서 중성선과 보호도체를 겸용(PEN)한다 | 계통 전체에서 중성선과 보호도체를 분리한다 / 전원측을 대지로부터 절연한다 / 노출도전부를 전원과 독립된 접지극에 접속한다 |
| kec-q05 | earthing-system | TT 계통 설명 | 노출도전부를 전원 접지와 전기적으로 독립된 접지극에 접속한다 | 전원측을 비접지 또는 임피던스로 접지한다 / 중성선과 보호도체를 겸용한다 / 노출도전부를 전원의 중성점에 보호도체로 접속한다 |
| kec-q06 | earthing-conductor | 큰 고장전류가 흐르지 않는 구리 접지도체 최소 단면적 | 6 mm² | 2.5 mm² / 16 mm² / 50 mm² |
| kec-q07 | earthing-conductor | 피뢰시스템이 접속된 구리 접지도체 최소 단면적 | 16 mm² | 6 mm² / 10 mm² / 25 mm² |
| kec-q08 | earthing-conductor | 접지극 매설 깊이 | 지하 0.75 m 이상 | 지하 0.5 m 이상 / 지하 0.6 m 이상 / 지하 1.0 m 이상 |
| kec-q09 | earthing-conductor | 구리 선도체 50 mm² → 보호도체 최소 단면적 | 25 mm² | 16 mm² / 35 mm² / 50 mm² |
| kec-q10 | insulation | 사용전압 380 V(FELV 아님) 저압 전로 절연저항 | DC 500 V 측정, 1.0 MΩ 이상 | DC 250 V 측정, 0.5 MΩ 이상 / DC 1,000 V 측정, 1.0 MΩ 이상 / DC 500 V 측정, 0.5 MΩ 이상 |
| kec-q11 | insulation | 최대사용전압 6,900 V 전로 절연내력 시험전압 | 10,350 V | 8,625 V / 7,590 V / 6,348 V |
| kec-q12 | insulation | 최대사용전압 22,900 V 중성점 다중접지 전로 시험전압 | 21,068 V | 28,625 V / 25,190 V / 34,350 V |
| kec-q13 | overhead | 저압 가공전선 도로 횡단 높이 | 지표상 6 m 이상 | 지표상 4 m 이상 / 지표상 5 m 이상 / 지표상 6.5 m 이상 |
| kec-q14 | overhead | 345 kV 특고압 가공전선(산지 아닌 곳) 지표상 높이 | 8.28 m | 8.16 m / 7.28 m / 8.40 m |
| kec-q15 | underground | 직접매설식, 차량 등 중량물 압력 우려 장소 매설 깊이 | 1.0 m 이상 | 0.6 m 이상 / 0.75 m 이상 / 1.2 m 이상 |
| kec-q16 | support | 지선의 안전율과 허용 인장하중 최저값 | 2.5 이상, 4.31 kN | 2.0 이상, 4.31 kN / 2.5 이상, 2.15 kN / 2.2 이상, 4.31 kN |
| kec-q17 | support | 전장 12 m 전주의 매설 깊이 | 2.0 m 이상 | 1.5 m 이상 / 2.5 m 이상 / 2.8 m 이상 |

`src/content/__tests__/verify-kec.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { expectAnswer } from './verifyHelpers';
import { specialHvHeight } from '../../visuals/math/clearance';

const fmt = (v: number) => `${Math.round(v).toLocaleString('en-US')} V`;

describe('전기설비기술기준 검산', () => {
  it('kec-q09 보호도체 S>35 → S/2', () => {
    expect(50 / 2).toBe(25);
    expectAnswer('kec-q09', '25 mm²');
  });
  it('kec-q11 7 kV 이하 1.5배', () => {
    expect(fmt(6900 * 1.5)).toBe('10,350 V');
    expectAnswer('kec-q11', '10,350 V');
  });
  it('kec-q12 다중접지 0.92배', () => {
    expect(fmt(22900 * 0.92)).toBe('21,068 V');
    expectAnswer('kec-q12', '21,068 V');
  });
  it('kec-q14 160 kV 초과 가산', () => {
    expect(specialHvHeight(345)).toBeCloseTo(8.28, 9);
    expectAnswer('kec-q14', '8.28 m');
  });
  it('kec-q17 전장 15 m 이하 1/6', () => {
    expect(12 / 6).toBe(2);
    expectAnswer('kec-q17', '2.0 m');
  });
});
```

- [ ] Step 1: `verify-kec.test.ts` 작성 → FAIL 확인
- [ ] Step 2: `kec.ts`에 개념 7·문항 17 작성. 수치를 쓰기 전에 각 값이 위 표·현행 KEC 조항과 일치하는지 한 번 더 대조
- [ ] Step 3: `npm test` → PASS
- [ ] Step 4: `git add -A && git commit -m "content: 전기설비기술기준 개념 7·문항 17"`
