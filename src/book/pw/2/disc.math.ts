export function divide(k: number) {
  const weights = [1, 1 + k, 1 + 3 * k + k * k];
  const sum = weights.reduce((a, b) => a + b);
  const volts = weights.map((w) => Math.round((34100 * w) / sum) / 1000);
  if (!k) volts.fill(34.1 / 3);
  else volts[1] = 34.1 - volts[0] - volts[2];
  return { volts, eff: (100 * sum) / (3 * weights[2]) };
}
export const center = (i: number) => 0.8 - i * 0.8;
