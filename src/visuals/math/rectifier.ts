export type RectifierKind = 'half' | 'full' | 'threeHalf' | 'threeFull';
const TAU = Math.PI * 2;
const mod = (x: number, m: number) => ((x % m) + m) % m;

const RAD = Math.PI / 180;

/** 저항 부하에서 출력이 0 이 되는 점호각(도) */
export const MAX_ALPHA: Record<RectifierKind, number> = { half: 180, full: 180, threeHalf: 150, threeFull: 120 };

/** 저항 부하의 직류 평균전압. 3상은 전류가 끊기기 시작하는 점호각(반파 30°, 전파 60°)부터 식이 바뀐다. */
export function averageDc(kind: RectifierKind, E: number, alphaDeg = 0): number {
  const c = Math.cos(alphaDeg * RAD);
  switch (kind) {
    case 'half': return (0.45 * E * (1 + c)) / 2;
    case 'full': return (0.9 * E * (1 + c)) / 2;
    case 'threeHalf': return alphaDeg <= 30 ? 1.17 * E * c : (1.17 / Math.sqrt(3)) * E * (1 + Math.cos((alphaDeg + 30) * RAD));
    case 'threeFull': return alphaDeg <= 60 ? 1.35 * E * c : 1.35 * E * (1 + Math.cos((alphaDeg + 60) * RAD));
  }
}

/** 상전압 최대값 1 기준 출력 순시값(저항 부하). 3상의 α 는 자연 전류(轉流)점 θ = 30° 부터 잰다. */
export function rectifiedSample(kind: RectifierKind, theta: number, alphaDeg = 0): number {
  const a = alphaDeg * RAD;
  switch (kind) {
    case 'half': { const ph = mod(theta, TAU); return ph >= a && ph <= Math.PI ? Math.sin(ph) : 0; }
    case 'full': { const ph = mod(theta, Math.PI); return ph >= a ? Math.sin(ph) : 0; }
    case 'threeHalf': return Math.max(0, Math.sin(Math.PI / 6 + a + mod(theta - Math.PI / 6 - a, TAU / 3)));
    case 'threeFull': return Math.max(0, Math.sqrt(3) * Math.sin(Math.PI / 3 + a + mod(theta - Math.PI / 6 - a, Math.PI / 3)));
  }
}

/** 그려진 출력 파형(상전압 최대값 1 기준)의 평균값. 각 방식의 averageDc 관례에 맞는 E를 넣는다. */
export function plottedAverage(kind: RectifierKind, alphaDeg = 0): number {
  // 3상 전파는 선간전압 실효값(√3·Vp/√2), 나머지는 상전압 실효값(Vp/√2)
  const E = kind === 'threeFull' ? Math.sqrt(1.5) : Math.SQRT1_2;
  return averageDc(kind, E, alphaDeg);
}
