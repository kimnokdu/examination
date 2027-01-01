import { describe, expect, it } from 'vitest';
import { atVoltage, fieldLag, LEAK, meanTorque, rotorCurrent, torqueI } from './repulsion.math';

describe('단상 반발 전동기', () => {
  it('전류가 같으면 0°와 90°에서 토크가 없고 45°에서 가장 크며, 좌우로 옮기면 방향이 바뀐다', () => {
    expect(torqueI(0)).toBeCloseTo(0, 12); expect(torqueI(90)).toBeCloseTo(0, 12); expect(torqueI(45)).toBeCloseTo(1, 12);
    for (let a = 1; a < 90; a++) { expect(torqueI(-a)).toBeCloseTo(-torqueI(a), 12); expect(torqueI(a)).toBeLessThanOrEqual(1); }
    expect(rotorCurrent(0)).toBe(1); expect(rotorCurrent(90)).toBeCloseTo(0, 12);
  });
  it('토크는 회전자의 자기모멘트와 고정자 자계의 벡터곱이다', () => {
    for (let a = -90; a <= 90; a += 5) {
      const r = (a * Math.PI) / 180;
      const m = [-Math.cos(r) * Math.cos(r), -Math.cos(r) * Math.sin(r)]; // 브러시 축 쪽 고정자 기자력을 지우는 방향
      expect(-m[1] * 1).toBeCloseTo(torqueI(a) / 2, 12); // m × B, B = +x
    }
  });
  it('전압이 일정하면 기동토크의 꼭대기가 45°보다 작은 각에 있다', () => {
    let best = 0;
    for (let a = 0; a <= 90; a++) if (atVoltage(a, 0).T > atVoltage(best, 0).T) best = a;
    expect(best).toBe(16);
    expect(atVoltage(0, 0).I).toBeCloseTo(1 / LEAK, 12);
    expect(atVoltage(90, 0).I).toBeCloseTo(1 / (1 + LEAK), 12);
  });
  it('빨라지면 토크와 전류가 줄고 역률이 좋아진다. 입력은 토크와 속도의 곱이다', () => {
    for (const a of [10, 25, 45, 70]) for (let n = 0; n < 1.6; n += 0.1) {
      const [p, q] = [atVoltage(a, n), atVoltage(a, n + 0.1)];
      expect(q.T).toBeLessThan(p.T); expect(q.pf).toBeGreaterThan(p.pf);
      expect(p.I * p.pf).toBeCloseTo(p.T * n, 12);
    }
  });
});
describe('단상 분권 전동기의 계자', () => {
  it('예제와 같이 84.3° 늦고, 콘덴서로 모두 상쇄하면 위상이 맞는다', () => {
    expect(fieldLag(0)).toBeCloseTo(84.29, 2); expect(meanTorque(fieldLag(0))).toBeCloseTo(0.0995, 4); expect(meanTorque(fieldLag(1))).toBe(1);
  });
  it('순시 토크의 평균이 cos 에 비례한다', () => {
    for (const lag of [0, 30, 84]) { let s = 0; for (let k = 0; k < 720; k++) { const w = (k * Math.PI) / 360; s += Math.sin(w) * Math.sin(w - (lag * Math.PI) / 180); } expect((2 * s) / 720).toBeCloseTo(meanTorque(lag), 9); }
  });
});
