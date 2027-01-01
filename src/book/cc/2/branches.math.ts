export function probe(x: number) {
  const angles = [-4, 0].map(p => Math.atan2(2, x - p) * 180 / Math.PI);
  return { angles, gain: Math.hypot(x, 2) * Math.hypot(x + 4, 2) };
}

// z=s+2 로 두면 z³−4z+K=0. 실근 −2u를 떼어 내고 이차식을 푼다.
export const split = 2 / Math.sqrt(3);
export function branches(u: number) {
  const d = 3 * u * u - 4;
  const pair = [-1, 1].map(sign => ({
    re: u - 2 + sign * Math.sqrt(Math.max(0, -d)),
    im: sign * Math.sqrt(Math.max(0, d)),
  }));
  return { gain: 8 * u * (u * u - 1), points: [{ re: -2 - 2 * u, im: 0 }, ...pair] };
}

// 분기점 근처에서 천천히 움직이고, 재생 막대의 80%에서 허수축을 지난다.
export function sweep(q: number) {
  const t = (q - 0.3) / 0.5;
  const u = t < 0 ? split - (split - 1) * (t / 0.6) ** 2 : split + (2 - split) * t ** 2;
  return branches(u);
}
export const rays = [60, 180, 300].map(deg => {
  const a = deg * Math.PI / 180;
  const r = deg === 180 ? 6 : 5.4;
  return [{ re: -2, im: 0 }, { re: -2 + r * Math.cos(a), im: r * Math.sin(a) }];
});
