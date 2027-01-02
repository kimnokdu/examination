import { speedOf } from "./turbine.math";
export const bladeRows = [0.46, 0.63, 0.86, 1.1].map((radius, i) => ({
  radius, x: -2.1 + i * 0.51,
  angles: Array.from({ length: 18 }, (_, j) => j * Math.PI / 9),
}));
export const angle = (t: number, poles: number) => 2 * Math.PI * speedOf(poles) * t / (60 * 180);
export const pressure = (reaction: boolean) => [10, reaction ? 7 : 4, 4];
export function balance(recovery: number) {
  const steam = 60 * recovery / 100 * 0.3;
  return [40, steam, 60 - steam];
}
export const supply = (running: boolean) => running ? '소내변압기' : '기동변압기';
