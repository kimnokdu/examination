import { describe, expect, it } from 'vitest';
import { complex, magnitude, type Complex } from '../../cc/1/complex.math';
import { distributed, totals } from './two-port.math';
import { compensator, lineQ, receivingCircle, receivingPoint, sendingCircle, sendingPoint, solve } from './power-circle.math';

const near = (a: Complex, b: Complex, d = 8) => { expect(a.re).toBeCloseTo(b.re, d); expect(a.im).toBeCloseTo(b.im, d); };

describe('원 위의 점은 회로를 바로 푼 값', () => {
  it.each([[complex(0, 50)], [complex(14, 48)], [complex(30, 40)]])('%o', (z) => {
    for (const [vs, vr] of [[154, 154], [161, 154], [150, 160]]) {
      const r = receivingCircle(vs, vr, z);
      const s = sendingCircle(vs, vr, z);
      for (const d of [-20, 0, 15, 30, 73, 90, 140]) {
        const direct = solve(vs, vr, z, d);
        near(receivingPoint(r, z, d), direct.r);
        near(sendingPoint(s, z, d), direct.s);
        // 송전과 수전의 유효전력 차이가 선로의 저항 손실
        expect(direct.s.re - direct.r.re).toBeCloseTo(3 * direct.i ** 2 * z.re, 8);
      }
    }
  });
  it('4단자정수가 있는 선로(A ≠ 1)에서도 S = 3 E_r I_r* 다', () => {
    const { Z, Y } = totals(300);
    const m = distributed(Z, Y);
    const c = receivingCircle(345, 345, m.B, m.A);
    const er = 345 / Math.sqrt(3);
    const d = (25 * Math.PI) / 180;
    // I_r = (E_s − A E_r)/B. A 는 실수, B 는 허수다
    const i = { re: (er * Math.sin(d)) / m.B.im, im: -(er * Math.cos(d) - m.A.re * er) / m.B.im };
    near(receivingPoint(c, m.B, 25), { re: 3 * er * i.re, im: -3 * er * i.im });
  });
});

describe('저항을 무시한 선로', () => {
  const c = receivingCircle(154, 154, complex(0, 50));
  it('중심 (0, −V_r²/X), 반지름 V_sV_r/X', () => {
    near(c.center, complex(0, -474.32));
    expect(c.radius).toBeCloseTo(474.32, 2);
  });
  it('P = V_sV_r sin δ / X, 최대는 90°', () => {
    expect(receivingPoint(c, complex(0, 50), 30).re).toBeCloseTo(237.16, 2);
    expect(receivingPoint(c, complex(0, 50), 90).re).toBeCloseTo(c.radius, 8);
  });
  it('237.16 MW, 지상 0.8 부하의 콘덴서', () => {
    expect(lineQ(c, c.radius / 2)).toBeCloseTo(-63.55, 2);
    expect(compensator(c, c.radius / 2, 0.8)).toBeCloseTo(241.42, 2);
    expect(compensator(c, 0, 0.8)).toBeCloseTo(0, 9);
    expect(Number.isNaN(lineQ(c, 500))).toBe(true);
  });
});

describe('조상설비 그림의 원(161 kV, 154 kV)', () => {
  const c = receivingCircle(161, 154, complex(0, 50));
  it('가벼운 부하에서는 리액터, 무거우면 콘덴서', () => {
    expect(compensator(c, 0, 0.8)).toBeCloseTo(-21.56, 2);
    expect(compensator(c, c.radius / 2, 0.8)).toBeGreaterThan(200);
  });
});

describe('본문의 예', () => {
  it('Z = 30 + j40', () => {
    const c = receivingCircle(154, 154, complex(30, 40));
    near(c.center, complex(-284.592, -379.456), 2);
    expect(c.center.re + c.radius).toBeCloseTo(189.7, 1);
    expect(magnitude(c.center)).toBeCloseTo(c.radius, 8);
  });
  it('P² + (Q + 450)² = 500²', () => {
    const c = { center: complex(0, -450), radius: 500 };
    expect(lineQ(c, 300)).toBeCloseTo(-50, 9);
    expect(compensator(c, 300, 0.8)).toBeCloseTo(275, 9);
    expect(compensator(c, 0, 1)).toBeCloseTo(-50, 9);
  });
});
