export const population = (k: number, generation: number) => 100 * k ** generation;
export const remaining = (halves: number) => 100 * 0.5 ** halves;
export const fuelEnd = (recycle: boolean) => (recycle ? ['재처리', '회수 물질', '폐기물 처분'] : ['직접 처분']);
export type Point = [number, number, number];
export function circuits(pwr: boolean): Point[][] {
  const x = pwr ? -0.36 : -1.85;
  const steam: Point[] = [
    [x, 0.53, 0],
    [x, 1.18, 0],
    [1.72, 1.18, 0],
    [1.72, 0.42, 0],
    [1.72, -0.79, 0],
  ];
  const feed: Point[] = [
    [1.72, -0.79, 0],
    [1.72, -1.32, 0],
    [x, -1.32, 0],
    [x, -0.56, 0],
    [x, 0.53, 0],
  ];
  const primary: Point[] = [
    [-1.85, -0.56, 0],
    [-1.85, 0.51, 0],
    [-1.85, 0.82, 0.24],
    [-0.56, 0.82, 0.24],
    [-0.56, -0.82, 0.24],
    [-1.85, -0.82, 0.24],
    [-1.85, -0.56, 0],
  ];
  return pwr ? [steam, feed, primary] : [steam, feed];
}

/** 중앙의 제어봉 안내관을 둘러싼 연료봉 단면. */
export const lattice = Array.from({ length: 9 }, (_, i) => ({
  x: 56 + 64 * (i % 3),
  y: 48 + 64 * Math.floor(i / 3),
  guide: i === 4,
}));
