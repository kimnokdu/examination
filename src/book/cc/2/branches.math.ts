export function probe(x: number) {
  const angles = [-4, 0].map(p => Math.atan2(2, x - p) * 180 / Math.PI);
  const lengths = [-4, 0].map(p => Math.hypot(x - p, 2));
  return { angles, lengths, gain: lengths[0] * lengths[1] };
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

// K(s+4)/[s(s+2)]: 복소근은 영점 −4를 중심으로 한 반지름 2√2의 원 위를 지난다.
export const radius = 2*Math.sqrt(2);
export const meet = [-4+radius, -4-radius] as const;
const pairAt = (k: number) => {
  const half = -(2+k)/2;
  const d = half*half-4*k;
  const w = Math.sqrt(Math.abs(d));
  return [1,-1].map(sign => d >= 0 ? { re: half+sign*w, im: 0 } : { re: half, im: sign*w });
};
// 앞 25 %는 분기점까지, 65 %까지는 원, 나머지는 영점과 무한대로 간다.
export function zeroSweep(q: number) {
  if (q < 0.25) {
    const gain = (6-2*radius)*(1-(1-q/0.25)**2);
    return { gain, points: pairAt(gain) };
  }
  if (q < 0.65) {
    const a = (q-0.25)/0.4*Math.PI;
    return { gain: 6-2*radius*Math.cos(a), points: [1,-1].map(sign => ({ re: -4+radius*Math.cos(a), im: sign*radius*Math.sin(a) })) };
  }
  // 영점으로 가는 근의 자리로 이득을 정한다. 두 근의 곱은 4K다.
  const x = meet[1]+(-4.05-meet[1])*((q-0.65)/0.35);
  const gain = -x*(x+2)/(x+4);
  return { gain, points: [{ re: x, im: 0 }, { re: 4*gain/x, im: 0 }] };
}

// 출발각: K/[s(s²+2s+2)]. 실근을 −u로 두고 이차식을 푼다.
export function leaving(u: number) {
  return { gain: u*(u*u-2*u+2), real: -u, re: (u-2)/2, im: Math.sqrt(3*u*u-4*u+4)/2 };
}
// 도착각: K(s²+2s+2)/s². 원점에서 떠나 영점에 이른다.
export function arriving(k: number) {
  return { re: -k/(1+k), im: Math.sqrt(k*k+2*k)/(1+k) };
}
