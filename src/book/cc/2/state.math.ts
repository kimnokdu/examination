// x'' + 0.5 x' + x = 0, x(0) = 1
export function motion(t: number, v: number) {
  const w = Math.sqrt(15) / 4;
  const a = Math.exp(-t / 4) * Math.cos(w * t);
  const b = Math.exp(-t / 4) * Math.sin(w * t) / w;
  return [a + (v + .25) * b, v * a - (1 + v / 4) * b];
}

export function split(t: number, initial: number) {
  const free = initial * Math.exp(-t);
  const driven = 1 - Math.exp(-t);
  return [free, driven, free + driven];
}
