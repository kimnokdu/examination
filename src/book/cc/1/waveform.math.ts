/** 파형의 평균값(절댓값의 한 주기 평균), 실효값, 파형률, 파고율. 최댓값은 1 */
export type WaveShape = 'sine' | 'full' | 'half' | 'triangle' | 'square' | 'pulse';

/** 한 주기를 0~1 로 본 자리 x 에서의 값 */
export function shapeValue(shape: WaveShape, x: number): number {
  const t = x - Math.floor(x);
  const s = Math.sin(2 * Math.PI * t);
  if (shape === 'sine') return s;
  if (shape === 'full') return Math.abs(s);
  if (shape === 'half') return t < 0.5 ? s : 0;
  if (shape === 'triangle') return t < 0.25 ? 4 * t : t < 0.75 ? 2 - 4 * t : 4 * t - 4;
  if (shape === 'square') return t < 0.5 ? 1 : -1;
  return t < 0.5 ? 1 : 0;
}

/** 수치적분(가운데 값)으로 구한다 */
export function waveStats(shape: WaveShape, n = 4000) {
  let abs = 0;
  let sq = 0;
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const v = shapeValue(shape, (i + 0.5) / n);
    abs += Math.abs(v);
    sq += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  const average = abs / n;
  const meanSquare = sq / n;
  const rms = Math.sqrt(meanSquare);
  const top = Math.round(peak * 1000) / 1000;
  return { peak: top, average, meanSquare, rms, formFactor: rms / average, crestFactor: top / rms };
}
