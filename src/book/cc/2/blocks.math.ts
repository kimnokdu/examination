/** 블록선도와 신호흐름선도의 셈. 전달함수 자리에는 s 를 정했을 때의 수(상수 이득)를 넣는다 */

export interface Edge { from: string; to: string; gain: number; name: string }
export interface Loop { nodes: string[]; edges: Edge[]; gain: number }
export interface Path extends Loop { delta: number }

const product = (es: readonly Edge[]) => es.reduce((p, e) => p * e.gain, 1);

/** from 에서 to 까지 같은 마디를 두 번 지나지 않는 길 */
function walks(edges: readonly Edge[], from: string, to: string, seen: string[] = [from]): Edge[][] {
  return edges.filter((e) => e.from === from).flatMap((e) => {
    if (e.to === to) return [[e]];
    if (seen.includes(e.to)) return [];
    return walks(edges, e.to, to, [...seen, e.to]).map((rest) => [e, ...rest]);
  });
}
const nodesOf = (es: readonly Edge[]) => [...new Set(es.flatMap((e) => [e.from, e.to]))];

/** 모든 루프. 마디의 모임이 같고 가지도 같은 것은 한 번만 센다 */
export function loopsOf(edges: readonly Edge[]): Loop[] {
  const found = new Map<string, Loop>();
  for (const node of nodesOf(edges)) {
    for (const es of walks(edges, node, node)) {
      const key = es.map((e) => edges.indexOf(e)).sort((a, b) => a - b).join();
      if (!found.has(key)) found.set(key, { nodes: nodesOf(es), edges: es, gain: product(es) });
    }
  }
  return [...found.values()];
}

/** 마디를 하나도 함께 쓰지 않는다 */
export const apart = (a: { nodes: string[] }, b: { nodes: string[] }) => !a.nodes.some((n) => b.nodes.includes(n));

/** Δ = 1 − (루프 이득의 합) + (서로 떨어진 두 루프의 곱의 합) − … */
export function determinant(loops: readonly Loop[]): number {
  const add = (start: number, chosen: Loop[], value: number): number =>
    loops.slice(start).reduce((sum, l, i) => {
      if (!chosen.every((c) => apart(c, l))) return sum;
      const v = -value * l.gain;
      return sum + v + add(start + i + 1, [...chosen, l], v);
    }, 0);
  return 1 + add(0, [], 1);
}

export function mason(edges: readonly Edge[], from: string, to: string) {
  const loops = loopsOf(edges);
  const delta = determinant(loops);
  const paths: Path[] = walks(edges, from, to).map((es) => {
    const nodes = nodesOf(es);
    return { nodes, edges: es, gain: product(es), delta: determinant(loops.filter((l) => apart(l, { nodes }))) };
  });
  return { paths, loops, delta, total: paths.reduce((s, p) => s + p.gain * p.delta, 0) / delta };
}

/** 마디의 값을 연립방정식으로 푼다. 마디의 값은 들어오는 가지의 (이득 × 떠난 마디의 값)의 합이고, from 마디는 1이다 */
export function solve(edges: readonly Edge[], from: string, to: string): number {
  const ids = nodesOf(edges);
  const m = ids.map((id) => {
    const row = ids.map((other) => (other === id ? 1 : 0));
    if (id !== from) for (const e of edges) if (e.to === id) row[ids.indexOf(e.from)] -= e.gain;
    return [...row, id === from ? 1 : 0];
  });
  const n = ids.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const k = m[r][c] / m[c][c];
      for (let j = c; j <= n; j++) m[r][j] -= k * m[c][j];
    }
  }
  const t = ids.indexOf(to);
  return m[t][n] / m[t][t];
}

/** 궤환 접속의 C/R. sign 은 가산점에서 궤환신호에 붙는 부호(부궤환이 −1). 분모가 0이면 정할 수 없어 null */
export function closed(G: number, H: number, sign: -1 | 1): number | null {
  const d = 1 - sign * G * H;
  return Math.abs(d) < 1e-9 ? null : G / d;
}

export interface Gains { G1: number; G2: number; G3: number; H1: number; H2: number }
/** 줄이기 그림이 넣어 보는 값 */
export const SAMPLE: Gains = { G1: 2, G2: 3, G3: 4, H1: 0.5, H2: 0.25 };

/** 겹친 고리의 선도(계 A). H1 은 G2 뒤에서 G1 앞으로, H2 는 G3 뒤에서 G2 앞으로 돌아온다 */
export function overlapped({ G1, G2, G3, H1, H2 }: Gains): Edge[] {
  return [
    { from: 'R', to: 'e1', gain: 1, name: '1' },
    { from: 'e1', to: 'e2', gain: G1, name: 'G_1' },
    { from: 'e2', to: 'x', gain: G2, name: 'G_2' },
    { from: 'x', to: 'C', gain: G3, name: 'G_3' },
    { from: 'x', to: 'e1', gain: -H1, name: '−H_1' },
    { from: 'C', to: 'e2', gain: -H2, name: '−H_2' },
  ];
}

/** 떨어진 고리의 선도(계 B). 궤환 둘을 차례로 잇고 G3 를 나란히 놓았다 */
export function separated({ G1, G2, G3, H1, H2 }: Gains): Edge[] {
  return [
    { from: 'R', to: 'e1', gain: 1, name: '1' },
    { from: 'e1', to: 'm', gain: G1, name: 'G_1' },
    { from: 'm', to: 'e1', gain: -H1, name: '−H_1' },
    { from: 'm', to: 'e2', gain: 1, name: '1' },
    { from: 'e2', to: 'y', gain: G2, name: 'G_2' },
    { from: 'y', to: 'e2', gain: -H2, name: '−H_2' },
    { from: 'y', to: 'C', gain: 1, name: '1' },
    { from: 'R', to: 'C', gain: G3, name: 'G_3' },
  ];
}

/** 계 A 를 블록으로 줄여 가는 다섯 장면의 C/R. 장면마다 그 그림의 블록만으로 셈한다 */
export function reduced({ G1, G2, G3, H1, H2 }: Gains): number[] {
  // 1. 처음: 신호를 연립해 푼다
  const first = solve(overlapped({ G1, G2, G3, H1, H2 }), 'R', 'C');
  // 2. 인출점을 G3 뒤로: 궤환 요소가 H1/G3
  const moved = H1 / G3;
  const second = closed(G1 * closed(G2 * G3, H2, -1)!, moved, -1)!;
  // 3. 안쪽 궤환을 한 블록으로
  const inner = (G2 * G3) / (1 + G2 * G3 * H2);
  const third = closed(G1 * inner, moved, -1)!;
  // 4. 직렬을 한 블록으로
  const series = (G1 * G2 * G3) / (1 + G2 * G3 * H2);
  const fourth = closed(series, moved, -1)!;
  // 5. 마지막 식
  const fifth = (G1 * G2 * G3) / (1 + G1 * G2 * H1 + G2 * G3 * H2);
  return [first, second, third, fourth, fifth];
}
