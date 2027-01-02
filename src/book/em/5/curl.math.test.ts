import { describe, expect, it } from 'vitest';
import { CELLS, H, Hxy, J, along, cellTurn, cellsReadout, coilA, merged, sector, sectorReadout, turnHead, wireA, wireB } from './curl.math';

describe('작은 고리의 회전', () => {
  it('도선 속에서는 J, 밖에서는 0, 걸치면 걸친 몫', () => {
    expect(sector(0.6).curl).toBeCloseTo(J, 12);
    expect(sector(1.5).curl).toBeCloseTo(0, 12);
    expect(sector(1).curl).toBeCloseTo((J * (1 - 0.8 ** 2)) / (1.2 ** 2 - 0.8 ** 2), 12);
  });
  it('성분으로 셈한 회전도 같다', () => {
    const d = 1e-5;
    for (const [x, y, want] of [[0.3, 0.4, J], [1.2, -0.9, 0]]) {
      expect((Hxy(x + d, y)[1] - Hxy(x - d, y)[1]) / (2 * d) - (Hxy(x, y + d)[0] - Hxy(x, y - d)[0]) / (2 * d)).toBeCloseTo(want, 6);
      expect(Math.hypot(...Hxy(x, y))).toBeCloseTo(H(Math.hypot(x, y)), 12);
    }
  });
  it('화면의 값끼리 맞는다', () => {
    for (let i = 4; i <= 18; i++) {
      const v = sectorReadout(i / 10);
      expect(Number(v.outer) - Number(v.inner)).toBeCloseTo(Number(v.sum), 9);
      expect(Number(v.sum) / Number(v.area)).toBeCloseTo(Number(v.curl), 1);
    }
    expect([sectorReadout(0.6).curl, sectorReadout(1.5).curl, sectorReadout(1.5).sum]).toEqual(['2.00', '0.00', '0.000']);
  });
});

describe('고리를 도는 촉', () => {
  it('두 호의 촉이 가리키는 쪽이 회전의 부호(시계 반대가 +)와 맞는다', () => {
    // 도선의 위쪽에서 두 호를 잰다. 수학 좌표(y 는 위가 +)로 바꿔 촉이 가리키는 방향을 구한다
    for (const [side, r] of [['outer', 0.8], ['inner', 0.4]] as const) {
      const [tip, a, b] = turnHead(0, 0, side);
      const way = [tip[0] - (a[0] + b[0]) / 2, -(tip[1] - (a[1] + b[1]) / 2)];
      // 고리의 가운데(반지름 0.6)에서 본 이 호의 자리. 반지름 벡터 × 진행 방향이 + 이면 고리를 시계 반대로 돈다
      const z = 0 * way[1] - (r - 0.6) * way[0];
      expect(z).toBeGreaterThan(0);
    }
    // 같은 쪽으로 돈 값이 + 일 때(도선 속) 회전도 + 이고 H 는 바깥 호에서 촉과 같은 쪽이다
    expect(sector(0.6).sum).toBeGreaterThan(0);
    const [tip, a] = turnHead(0, 0, 'outer');
    expect(Math.sign(tip[0] - a[0])).toBe(Math.sign(Hxy(0, 0.8)[0]));
  });
});

describe('스토크스의 칸', () => {
  it('칸의 테두리를 돈 값이 칸 안의 전류다', () => {
    CELLS.forEach((_, i) => {
      const [x, y] = CELLS[i];
      const turn = [[x, y, x + 1, y], [x + 1, y, x + 1, y + 1], [x + 1, y + 1, x, y + 1], [x, y + 1, x, y]]
        .reduce((s, [a, b, c, d]) => s + along({ from: [a, b], to: [c, d] }, 2000), 0);
      expect(turn).toBeCloseTo(cellTurn(i), 4);
    });
  });
  it('붙인 칸의 합 = 바깥 테두리의 선적분', () => {
    for (let k = 1; k <= 16; k++) {
      const total = CELLS.slice(0, k).reduce((s, _, i) => s + cellTurn(i), 0);
      expect(merged(k).border.reduce((s, e) => s + along(e, 2000), 0)).toBeCloseTo(total, 4);
      expect(merged(k).border.length + merged(k).inner.length).toBe(4 * k);
    }
    expect([cellsReadout(3).sum, cellsReadout(4).sum, cellsReadout(16).sum]).toEqual(['4.71', '6.28', '6.28']);
    expect(cellsReadout(16).border).toBe(16);
  });
});

describe('벡터 포텐셜', () => {
  const d = 1e-6;
  it('직선: B = −dA/dr 이고, 네모 길의 A 의 합이 자속이다', () => {
    for (const r of [0.6, 1.2, 2.5]) expect(-(wireA(r + d) - wireA(r - d)) / (2 * d)).toBeCloseTo(wireB(r), 6);
    let flux = 0;
    for (let i = 0; i < 2000; i++) flux += wireB(0.6 + ((i + 0.5) * 1.2) / 2000) * (1.2 / 2000);
    expect(wireA(0.6) - wireA(1.8)).toBeCloseTo(flux, 6);
  });
  it('솔레노이드: B = (1/r) d(rA)/dr 은 속에서 1, 밖에서 0. 바깥 원의 합은 속의 자속', () => {
    for (const [r, b] of [[0.5, 1], [1.7, 0]]) expect(((r + d) * coilA(r + d) - (r - d) * coilA(r - d)) / (2 * d * r)).toBeCloseTo(b, 6);
    expect(2 * Math.PI * 2 * coilA(2)).toBeCloseTo(Math.PI, 12);
  });
});
