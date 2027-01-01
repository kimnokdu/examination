import { expect, it } from 'vitest';
import { HIGH, atLoad, auto, dist, lows, primary, share, star, tapOf, volt, windings, type P, type Three } from './special.math';

const RS = [0.5, 0.6, 0.75, 0.9, 0.95];
it('단권변압기: 들어간 용량과 나온 용량이 같고, 직렬 권선과 공통 권선의 용량이 같다', () => {
  for (const low of [1650, 2475, 3135]) {
    const a = auto(low, 3300, 10);
    expect(low * a.input).toBeCloseTo(a.whole);
    expect(low * a.common).toBeCloseTo(a.self);
  }
});
it('3상 단권: 낮은 쪽 단자도 한 변이 r 인 정삼각형이다', () => {
  for (const k of ['Y', 'D', 'V'] as Three[]) for (const r of RS) {
    const [a, b, c] = lows(k, r);
    for (const d of [dist(a, b), dist(b, c), dist(c, a)]) expect(d).toBeCloseTo(r, 9);
  }
  expect(tapOf(0.5)).toBeCloseTo(0.5);
  expect(dist(HIGH[0], HIGH[1])).toBeCloseTo(1);
});
it('3상 단권: 자기용량의 비가 권선의 전압과 전류로 셈한 값과 같다', () => {
  for (const r of RS) {
    // 높은 쪽 선전류 1, 부하용량 √3. Y 와 V 의 직렬 권선에는 선전류가 흐른다
    for (const k of ['Y', 'V'] as Three[]) {
      const va = windings(k, r).reduce((s, [h, t]) => s + dist(h, t), 0);
      expect(va / Math.sqrt(3)).toBeCloseTo(share(k, r), 9);
    }
    // Δ: 탭에서 나가는 전류 1/r 을 기자력이 맞게 나눈다. 권선의 두 부분은 전압이 x, 1-x, 전류가 (1-x)/r, x/r
    const x = tapOf(r);
    expect((3 * x * (1 - x)) / r / Math.sqrt(3)).toBeCloseTo(share('D', r), 9);
    expect(share('Y', r)).toBeLessThan(share('V', r));
    expect(share('V', r)).toBeLessThan(share('D', r));
  }
});
it('3상 단권 Δ: 선전류가 고압 쪽에서 1이 된다', () => {
  // 탭에서 나가는 전류는 낮은 쪽 상전압(중심에서 탭)과 나란하고 크기가 1/r
  const r = 0.75, x = tapOf(r);
  const out = lows('D', r).map(([a, b]): P => { const n = Math.hypot(a, b); return [a / n / r, b / n / r]; });
  // A 에서 AB 권선으로 드는 (1-x)·out_ab 와 CA 권선에서 오는 x·out_ca 의 합
  const s: P = [(1 - x) * out[0][0] + x * out[2][0], (1 - x) * out[0][1] + x * out[2][1]];
  expect(Math.hypot(...s)).toBeCloseTo(1, 9);
  expect(s[0]).toBeCloseTo(0, 9); // A 의 상전압과 나란하다
});
it('3상 단권 변연장 Δ: 본문의 비가 늘인 변의 길이와 권선 전류로 셈한 값과 같다', () => {
  for (const r of [0.3, ...RS]) {
    const text = (Math.sqrt(4 - r * r) - Math.sqrt(3) * r) / 2;
    // 높은 쪽 선전류가 1이면 부하용량 √3, 늘인 부분 셋의 용량은 3s
    const s = text / Math.sqrt(3);
    // 한 변이 r 인 작은 Δ의 꼭짓점에서 변을 s 만큼 늘인 끝. 높은 쪽 한 변이 1이어야 한다
    const low = HIGH.map(([x, y]): P => [x * r, y * r]);
    const ends = low.map((p, k): P => { const q = low[(k + 1) % 3]; return [p[0] + ((p[0] - q[0]) * s) / r, p[1] + ((p[1] - q[1]) * s) / r]; });
    for (const k of [0, 1, 2]) expect(dist(ends[k], ends[(k + 1) % 3])).toBeCloseTo(1, 9);
    // 기자력: 작은 Δ의 변에는 s/r 이 흐른다. 꼭짓점에 모인 세 전류의 합이 낮은 쪽 선전류 1/r 이다
    const unit = ends.map(([x, y]): P => { const n = Math.hypot(x, y); return [x / n, y / n]; });
    // 꼭짓점 0: 늘인 부분의 전류, 변 01 과 변 20 의 전류(늘인 부분과 반대 위상)
    const out = [0, 1].map((i) => unit[0][i] + (s / r) * (unit[0][i] - unit[2][i]));
    expect(Math.hypot(out[0], out[1])).toBeCloseTo(1 / r, 9);
  }
});
it('3권선: 콘덴서가 무효전력과 같으면 역률 1, 넘으면 진상', () => {
  expect(primary(0).s).toBeCloseTo(100);
  expect(primary(0).pf).toBeCloseTo(0.8);
  expect(primary(60).pf).toBe(1);
  expect(primary(100).q).toBe(-40);
  expect(star(10, 4, 12)).toEqual([9, 1, 3]);
});
it('누설변압기: 단락해도 전류가 1/X 에서 멈추고, 곡선 위에 있다', () => {
  expect(atLoad(0, 0.8).i).toBeCloseTo(1.25);
  for (const r of [0, 0.3, 1, 2]) { const a = atLoad(r, 0.8); expect(volt(a.i, 0.8)).toBeCloseTo(a.v, 9); expect(a.v ** 2 + a.drop ** 2).toBeCloseTo(1); }
  expect(atLoad(0.6, 0.8).i).toBeCloseTo(1);
});
