import { describe, expect, it } from 'vitest';
import { instant, M, reactance, run, speedAt, torqueAt, type Feed } from './series-motor.math';

const mean = (feed: Feed) => { let s = 0; for (let k = 0; k < 720; k++) s += instant(feed, (k * Math.PI) / 360).T; return s / 720; };

describe('단상 직권 정류자 전동기', () => {
  it('정격은 예제와 같다: 10 A, 역률 0.8, 속도기전력 70 V, 출력 700 W', () => {
    const r = run(1);
    expect(r.I).toBeCloseTo(10, 9); expect(r.pf).toBeCloseTo(0.8, 9); expect(r.E).toBeCloseTo(70, 9); expect(r.P).toBeCloseTo(700, 9);
  });
  it('전압의 세 성분이 전원 전압을 이루고, 입력은 출력과 동손의 합이다', () => {
    for (let n = 0; n <= 2; n += 0.1) for (const comp of [false, true]) {
      const r = run(n, comp);
      expect(Math.hypot(r.E + r.IR, r.IX)).toBeCloseTo(M.V, 9);
      expect(M.V * r.I * r.pf).toBeCloseTo(r.P + r.I ** 2 * M.R, 6);
      expect(run(n + 0.1, comp).pf).toBeGreaterThan(r.pf);
      expect(run(n, true).pf).toBeGreaterThan(run(n, false).pf);
    }
    expect(reactance(true)).toBeLessThan(reactance(false));
  });
  it('토크와 속도의 두 식이 서로 거꾸로다. 교류가 늘 느리다', () => {
    for (let T = 0.3; T <= 2.5; T += 0.1) {
      for (const ac of [true, false]) expect(torqueAt(speedAt(T, ac), ac)).toBeCloseTo(T, 9);
      expect(speedAt(T, true)).toBeLessThan(speedAt(T, false));
      expect(speedAt(T, true)).toBeGreaterThan(0);
    }
  });
  it('직권은 평균이 최댓값의 반이고 음이 되지 않는다. 계자만 직류면 평균이 0', () => {
    expect(mean('dc')).toBeCloseTo(1, 9); expect(mean('ac')).toBeCloseTo(0.5, 9); expect(mean('mixed')).toBeCloseTo(0, 9);
    for (let k = 0; k < 360; k++) expect(instant('ac', k / 57.3).T).toBeGreaterThanOrEqual(0);
  });
});
