/** 6-6의 자기회로: 창이 뚫린 네모 철심 한 곳에 공극을 낸다. 누설과 가장자리 퍼짐은 셈에서 뺀다 */
import { coreH, MU0 } from './core.math';

export const CIRCUIT = { N: 1000, I: 0.4, lc: 0.8, S: 1e-3, muS: 2000 };

export const reluctance = (l: number, muS: number, S: number) => l / (muS * MU0 * S);

/** 투자율이 일정한 철심. lg 는 공극 [mm] */
export function gapped(lg: number) {
  const { N, I, lc, S, muS } = CIRCUIT;
  const Rc = reluctance(lc, muS, S);
  const Rg = reluctance(lg * 1e-3, 1, S);
  const flux = (N * I) / (Rc + Rg);
  return { Rc, Rg, R: Rc + Rg, flux, B: flux / S, ratio: (Rc + Rg) / Rc };
}

/** 포화하는 철심에서 B [T] 를 만드는 데 드는 기자력 [AT] 을 철심 몫과 공극 몫으로 */
export function mmf(B: number, lg: number) {
  const core = coreH(B) * CIRCUIT.lc;
  const gap = (B / MU0) * lg * 1e-3;
  return { core, gap, total: core + gap };
}

/** 그림의 공극 길이(실제보다 크다) */
export const drawnGap = (lg: number) => 0.15 * lg;

export type P2 = [number, number];
/** 철심의 다리 가운데 x, 계철 가운데 y, 두께 */
export const CORE = { x: 1.15, y: 1.05, t: 0.55 };
/** 가장자리 퍼짐: 공극 가운데에서 바깥 선이 부푸는 길이. 공극이 넓을수록 크다 */
export const bulge = (offset: number, lg: number) => (offset / 0.16) * 0.9 * drawnGap(lg);

/** 자속의 길 하나(offset 은 다리 가운데에서 비켜난 거리. +가 바깥쪽). 왼쪽 다리를 올라 위를 지나 오른쪽 다리를 내려온다 */
export function fluxLoop(offset: number, lg: number): P2[] {
  const { x, y } = CORE;
  const [X, Y, g] = [x + offset, y + offset, drawnGap(lg) / 2];
  const b = bulge(offset, lg);
  const gapPts = g > 0 ? Array.from({ length: 9 }, (_, i): P2 => {
    const u = i / 8;
    return [X + b * Math.sin(Math.PI * u), g - 2 * g * u];
  }) : [];
  return [[-X, -Y], [-X, Y], [X, Y], ...gapPts, [X, -Y], [-X, -Y]];
}

/** 누설자속: 코일의 위에서 나와 창을 건너거나 바깥 공기를 돌아 아래로 돌아온다. side 는 +1 창 쪽, −1 바깥쪽 */
export function leakPath(side: 1 | -1, reach: number): P2[] {
  const x0 = -CORE.x + side * (CORE.t / 2);
  return Array.from({ length: 21 }, (_, i): P2 => {
    const a = Math.PI * (i / 20);
    return [x0 + side * reach * Math.sin(a), 0.75 * Math.cos(a)];
  });
}
