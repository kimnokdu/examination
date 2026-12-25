/** 평면파와 방사. 좌표는 화면의 (x 오른쪽, y 위, z 앞). 파는 x 를 따라 나아가고 E 는 y 쪽이다 */
import { cross, type Vec } from '../5/current.math';

export const C = 3e8;
export const ETA0 = 120 * Math.PI;
export const speed = (eps: number, mu: number) => C / Math.sqrt(eps * mu);
export const eta = (eps: number, mu: number) => ETA0 * Math.sqrt(mu / eps);

/** 진행 방향 dir(±1)인 파의 순시값. x 와 lambda 는 같은 단위, q 는 주기로 센 시각. E 의 최댓값이 1 */
export const wave = (x: number, q: number, dir: number, lambda: number) => Math.cos(2 * Math.PI * (q - (dir * x) / lambda));
/** E 와 진행 방향에서 H 의 방향을 얻는다: n × E. 그러면 E × H 가 n 쪽이다 */
export const fieldH = (e: Vec, dir: number): Vec => cross([dir, 0, 0], e);

/** 길이가 파장보다 아주 짧은 안테나의 전기력선. rho = 2πr/λ, q 는 주기로 센 시각. sin²θ·g(rho, q) 가 같은 점을 이으면 전기력선이다 */
export const flowG = (rho: number, q: number) => { const s = rho - 2 * Math.PI * q; return Math.cos(s) / rho + Math.sin(s); };
/** 적도 가까이에서는 각이 빨리 변하므로 점을 더 촘촘히 놓는다 */
const NEAR = [0.03, 0.12, 0.3, 0.6];
/** 값이 level 인 전기력선들. 오른쪽 위 4분면의 [ρ, θ] 를 이은 토막들이다. 끝이 적도(θ = 90°)이면 아래쪽과 이어진다 */
export function lines(level: number, q: number, from: number, to: number, n = 360): [number, number][][] {
  const out: [number, number][][] = [];
  let run: [number, number][] = [];
  const ratio = (rho: number) => level / flowG(rho, q);
  const inside = (v: number) => v > 0 && v <= 1;
  /** 토막의 끝: g = level 이 되는 자리를 이분법으로 찾아 적도에 꼭 붙인다 */
  const edge = (a: number, b: number): [number, number] | undefined => {
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (inside(ratio(m))) a = m; else b = m; }
    return Math.abs(ratio(a) - 1) < 1e-3 ? [a, Math.PI / 2] : undefined;
  };
  const on = (rho: number): [number, number] => [rho, Math.asin(Math.sqrt(Math.min(1, Math.max(0, ratio(rho)))))];
  let old = from;
  for (let i = 0; i <= n; i++) {
    const rho = from + ((to - from) * i) / n;
    const v = ratio(rho);
    if (inside(v)) {
      if (!run.length && i > 0) { const e = edge(rho, old); if (e) run.push(e, ...NEAR.map((u) => on(e[0] + (rho - e[0]) * u))); }
      run.push([rho, Math.asin(Math.sqrt(v))]);
    } else if (run.length) {
      const e = edge(old, rho); if (e) run.push(...[...NEAR].reverse().map((u) => on(e[0] + (old - e[0]) * u)), e);
      out.push(run); run = [];
    }
    old = rho;
  }
  if (run.length) out.push(run);
  return out.filter((r) => r.length > 1);
}
/** 적도에서 전계가 위로 향하면 +, 아래로 향하면 − (−dg/dρ 가 θ 쪽, 곧 아래쪽 몫이다) */
export const upward = (rho: number, q: number) => { const d = 1e-4; return (flowG(rho + d, q) - flowG(rho - d, q)) / (2 * d); };
/** 멀리서 본 세기의 방향 몫. 축에서 잰 각 θ(도) */
export const lobe = (deg: number) => Math.abs(Math.sin((deg * Math.PI) / 180));
