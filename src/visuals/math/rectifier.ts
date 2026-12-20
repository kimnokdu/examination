export type RectifierKind = 'half' | 'full' | 'threeHalf' | 'threeFull';
const TAU = Math.PI * 2;
const mod = (x: number, m: number) => ((x % m) + m) % m;

export function averageDc(kind: RectifierKind, E: number, alphaDeg = 0): number {
  const c = Math.cos((alphaDeg * Math.PI) / 180);
  switch (kind) {
    case 'half': return (0.45 * E * (1 + c)) / 2;
    case 'full': return (0.9 * E * (1 + c)) / 2;
    case 'threeHalf': return 1.17 * E * c;
    case 'threeFull': return 1.35 * E * c;
  }
}

/** 상전압 최대값 1 기준 출력 순시값. α는 단상(half/full)에만 적용. */
export function rectifiedSample(kind: RectifierKind, theta: number, alphaDeg = 0): number {
  const a = (alphaDeg * Math.PI) / 180;
  const p = [0, -TAU / 3, TAU / 3].map((s) => Math.sin(theta + s));
  switch (kind) {
    case 'half': { const ph = mod(theta, TAU); return ph >= a && ph <= Math.PI ? Math.sin(ph) : 0; }
    case 'full': { const ph = mod(theta, Math.PI); return ph >= a ? Math.sin(ph) : 0; }
    case 'threeHalf': return Math.max(...p);
    case 'threeFull': return Math.max(...p) - Math.min(...p);
  }
}
