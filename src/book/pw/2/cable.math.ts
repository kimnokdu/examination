export const layers = [
  '도체',
  '내부 반도전층',
  '절연체',
  '외부 반도전층',
  '금속 차폐층',
  '방식층',
];
export const radius = [0.32, 0.4, 0.7, 0.78, 0.88, 1];
export function layerTop(i: number, mode: number) {
  return 1.8 - (mode ? 0 : 0.57 * i);
}
export function fault(x: number) {
  return { other: 2400 - x, time: (2 * x) / 160, ratio: x / 2400 };
}
