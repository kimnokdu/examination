/** 창 안에 나누어 감은 순서. p 가 저압(철심 쪽), s 가 고압, 값은 그 권선의 몇 분의 몇인가. 폭도 그만큼 차지한다(두 권선의 폭은 같다) */
export interface Section { side: 'p' | 's'; share: number }
export const ARRANGEMENTS: Record<1 | 2 | 4, readonly Section[]> = {
  1: [{ side: 'p', share: 1 }, { side: 's', share: 1 }],
  2: [{ side: 'p', share: 1 / 2 }, { side: 's', share: 1 }, { side: 'p', share: 1 / 2 }],
  4: [{ side: 'p', share: 1 / 4 }, { side: 's', share: 1 / 2 }, { side: 'p', share: 1 / 2 }, { side: 's', share: 1 / 2 }, { side: 'p', share: 1 / 4 }],
};

/** 경계마다의 (자리 0~1, 그때까지 둘러싼 기자력). 한 권선 전체의 기자력 NI 를 1로 본다. 틈은 무시한다 */
export function mmfProfile(list: readonly Section[]): [number, number][] {
  const pts: [number, number][] = [[0, 0]];
  let [x, f] = [0, 0];
  for (const s of list) {
    x += s.share / 2;
    f += s.side === 'p' ? s.share : -s.share;
    pts.push([x, f]);
  }
  return pts;
}

export const peakMmf = (list: readonly Section[]) => Math.max(...mmfProfile(list).map(([, f]) => Math.abs(f)));

/** 누설 자계의 에너지(누설리액턴스에 비례): 기자력의 제곱을 폭 전체에 더한 값 */
export function leakageEnergy(list: readonly Section[]): number {
  const pts = mmfProfile(list);
  return pts.slice(1).reduce((sum, [x, f], i) => { const [x0, f0] = pts[i]; return sum + ((x - x0) * (f0 * f0 + f0 * f + f * f)) / 3; }, 0);
}
