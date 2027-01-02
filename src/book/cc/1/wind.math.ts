export function winding(center: number, reverse: boolean) {
  return Array.from({ length: 161 }, (_, i): [number, number, number] => {
    const q = i / 160,
      a = 8 * Math.PI * q * (reverse ? -1 : 1);
    return [center + 1.6 * (q - 0.5), 0.65 * Math.cos(a), 0.65 * Math.sin(a)];
  });
}
export const seriesH = (m: number, aid: boolean) => 13 + (aid ? 2 : -2) * m;
export const parallelH = (aid: boolean) => 27 / (aid ? 7 : 19);
