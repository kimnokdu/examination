// 길이 m, 단면적 mm², 온도 °C. 직경은 단면적의 제곱근에 비례한다.
export function conductor(length: number, area: number, temp: number) {
  const base = 0.02 * length / area;
  const r = base * (1 + 0.004 * (temp - 20));
  return { r, base, radius: 12 * Math.sqrt(area), width: 1.2 * length };
}

// 직렬에서는 12 V, 병렬에서는 12 A를 나눈다.
export function split(a: number, parallel: boolean) {
  const b = 12 - a;
  const total = parallel ? a*b/(a+b) : a+b;
  const first = 12 * (parallel ? b : a) / (a+b);
  return { b, total, first, second: 12-first, common: parallel ? 12*total : 12/total };
}

// 18 V 전원과 3 Ω을 거쳐 6 Ω과 b로 갈라진다.
export function branches(b: number) {
  const load = 1 / (1/6 + 1/b);
  const i = 18 / (3 + load);
  const v = i * load;
  return { i, v, drop: 3*i, left: v/6, right: v/b };
}

export function travel(amps: number, phase: number) {
  return amps * phase * 10 * 16;
}

export function ohmic(r: number, v: number) {
  return { i: v/r, g: 1/r };
}
