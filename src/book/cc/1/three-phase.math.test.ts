import { describe, expect, it } from 'vitest';
import { abs, arg, sub, vBank } from '../../mc/4/connection.math';
import { add, conj, deltaCurrents, lineRatio, mul, phases, polar, powers, twoMeters, wye } from './three-phase.math';

describe('3상 셈', () => {
  it('선간전압은 n상에서 2 sin(π/n)배이고 90 − 180/n 도 앞선다', () => {
    for (const n of [3, 4, 6, 12]) {
      expect(lineRatio(n).size).toBeCloseTo(2 * Math.sin(Math.PI / n));
      expect(lineRatio(n).lead).toBeCloseTo(90 - 180 / n);
      expect(abs(add(...phases(n)))).toBeCloseTo(0);
    }
    expect(lineRatio(3, 'acb').lead).toBeCloseTo(-30);
    expect(lineRatio(6).size).toBeCloseTo(1);
  });
  it('Δ의 선전류는 √3배이고 30° 뒤진다', () => {
    for (const t of [-90, 0, 37, 90]) {
      const { ab, a } = deltaCurrents(t, 5);
      expect(abs(a)).toBeCloseTo(5 * Math.sqrt(3));
      expect(((arg(a) - arg(ab) + 540) % 360) - 180).toBeCloseTo(-30);
    }
  });
  it('세 상의 순시전력의 합은 3 V I cos θ 로 일정하다', () => {
    for (const t of [0, 30, 90]) for (const wt of [0, 0.7, 2.9, 5]) {
      expect(powers(100, 10, t, wt).reduce((s, p) => s + p, 0)).toBeCloseTo(3000 * Math.cos((t * Math.PI) / 180));
    }
  });
  it('2전력계의 합은 P, 차의 √3배는 Q', () => {
    for (let t = -90; t <= 90; t += 15) {
      const { w1, w2 } = twoMeters(200, 10, t);
      const r = (t * Math.PI) / 180;
      const s = Math.sqrt(3) * 2000;
      expect(w1 + w2).toBeCloseTo(s * Math.cos(r));
      expect(Math.sqrt(3) * (w1 - w2)).toBeCloseTo(s * Math.sin(r));
      expect(2 * Math.sqrt(w1 * w1 + w2 * w2 - w1 * w2)).toBeCloseTo(s);
      expect(w1).toBeCloseTo(2000 * Math.cos(((30 - t) * Math.PI) / 180));
      expect(w2).toBeCloseTo(2000 * Math.cos(((30 + t) * Math.PI) / 180));
    }
    expect(twoMeters(200, 10, 60).w2).toBeCloseTo(0);
  });
  it('Δ-Y 변환은 어느 두 단자 사이의 저항도 같게 둔다', () => {
    const [ab, bc, ca] = [60, 20, 30];
    const y = wye(ab, bc, ca);
    const par = (x: number, z: number) => (x * z) / (x + z);
    expect(y.a + y.b).toBeCloseTo(par(ab, bc + ca));
    expect(y.b + y.c).toBeCloseTo(par(bc, ca + ab));
    expect(y.c + y.a).toBeCloseTo(par(ca, ab + bc));
    expect(wye(30, 30, 30).a).toBeCloseTo(10);
  });
  it('V결선의 두 권선 전압은 빈 자리의 전압을 만들고 출력은 √3 P₁', () => {
    const [a, b, c] = phases(3);
    const [ab, bc, ca] = [sub(a, b), sub(b, c), sub(c, a)];
    expect(abs(add(ab, bc, ca))).toBeCloseTo(0);
    // 역률 1: 선전류를 흘리는 두 권선의 유효전력은 각각 V I cos 30°
    const ia = polar(1, 0);
    const v = 1 / abs(ab);
    expect(mul([ab[0] * v, ab[1] * v], conj(ia))[0]).toBeCloseTo(Math.cos(Math.PI / 6));
    expect(vBank(1).power).toBeCloseTo(Math.sqrt(3));
    expect(vBank(1).use).toBeCloseTo(0.866);
    expect(vBank(1).ratio).toBeCloseTo(0.577, 3);
  });
});
