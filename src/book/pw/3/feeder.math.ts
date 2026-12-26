/** 배전선의 형태마다, 고장 난 곳을 떼어 낸 뒤에 어느 부하가 전기를 받는지 */
export type Form = 'radial' | 'loop' | 'bank' | 'net';
export type Fault = 'none' | 'trunk' | 'far' | 'branch';
export type Pt = readonly [number, number];

/** 선 하나. open: 이 고장에서 끊어지는 선(차단기, 개폐기, 퓨즈가 열리거나 고장 난 구간 자체) */
export interface Edge { id: string; a: string; b: string; open?: readonly Fault[] }
export interface Net {
  nodes: Record<string, Pt>;
  sources: readonly string[];
  edges: readonly Edge[];
  /** 수용가가 붙은 점 */
  loads: readonly string[];
  /** 변압기가 놓인 선 */
  transformers: readonly string[];
  faults: Partial<Record<Fault, { name: string; at: Pt }>>;
}

const e = (id: string, a: string, b: string, ...open: Fault[]): Edge => ({ id, a, b, open });

export const NETS: Record<Form, Net> = {
  radial: {
    nodes: { s: [34, 46], a: [100, 46], b: [200, 46], c: [300, 46], u: [100, 150], v: [200, 150], w: [300, 150] },
    sources: ['s'],
    // 앞 구간이 고장 나면 변전소의 차단기가 열린 채로 남고, 뒤 구간은 개폐기로 떼어 낸다
    edges: [e('sa', 's', 'a', 'trunk'), e('ab', 'a', 'b'), e('bc', 'b', 'c', 'far'), e('au', 'a', 'u'), e('bv', 'b', 'v', 'branch'), e('cw', 'c', 'w')],
    loads: ['u', 'v', 'w'],
    transformers: [],
    faults: { trunk: { name: '앞 구간', at: [68, 46] }, far: { name: '뒤 구간', at: [250, 46] }, branch: { name: '분기선', at: [200, 100] } },
  },
  loop: {
    // k, l, m, n 은 고리가 꺾이는 자리다
    nodes: { s: [34, 85], k: [34, 30], a: [120, 30], b: [260, 30], l: [320, 30], m: [320, 140], c: [180, 140], n: [34, 140], u: [120, 80], v: [260, 80], w: [180, 170] },
    sources: ['s'],
    edges: [
      e('sk', 's', 'k', 'trunk'), e('ka', 'k', 'a', 'trunk'), e('ab', 'a', 'b', 'far'), e('bl', 'b', 'l'), e('lm', 'l', 'm'), e('mc', 'm', 'c'), e('cn', 'c', 'n'), e('ns', 'n', 's'),
      e('au', 'a', 'u'), e('bv', 'b', 'v', 'branch'), e('cw', 'c', 'w'),
    ],
    loads: ['u', 'v', 'w'],
    transformers: [],
    faults: { trunk: { name: '앞 구간', at: [76, 30] }, far: { name: '뒤 구간', at: [190, 30] }, branch: { name: '분기선', at: [260, 55] } },
  },
  bank: {
    nodes: { s: [34, 34], a: [100, 34], b: [200, 34], c: [300, 34], p: [100, 116], q: [200, 116], r: [300, 116], u: [100, 170], v: [200, 170], w: [300, 170] },
    sources: ['s'],
    edges: [
      e('sa', 's', 'a', 'trunk'), e('ab', 'a', 'b'), e('bc', 'b', 'c'),
      e('ap', 'a', 'p'), e('bq', 'b', 'q', 'far'), e('cr', 'c', 'r'),
      e('pq', 'p', 'q'), e('qr', 'q', 'r'),
      e('pu', 'p', 'u'), e('qv', 'q', 'v', 'branch'), e('rw', 'r', 'w'),
    ],
    loads: ['u', 'v', 'w'],
    transformers: ['ap', 'bq', 'cr'],
    faults: { trunk: { name: '고압선', at: [66, 34] }, far: { name: '변압기', at: [200, 76] }, branch: { name: '인입선', at: [200, 145] } },
  },
  net: {
    nodes: {
      s: [34, 24], t: [34, 56],
      a: [100, 24], c: [300, 24], b: [200, 56], d: [336, 56], z: [336, 24],
      p: [100, 116], q: [200, 116], r: [300, 116], u: [100, 170], v: [200, 170], w: [300, 170],
    },
    sources: ['s', 't'],
    edges: [
      e('sa', 's', 'a', 'trunk'), e('ac', 'a', 'c', 'trunk'), e('tb', 't', 'b'),
      // 고장 난 고압선에 이어진 변압기는 2차 쪽의 네트워크 프로텍터가 열린다
      e('ap', 'a', 'p', 'trunk'), e('bq', 'b', 'q', 'far'), e('cr', 'c', 'r', 'trunk'),
      e('pq', 'p', 'q'), e('qr', 'q', 'r'),
      e('pu', 'p', 'u'), e('qv', 'q', 'v', 'branch'), e('rw', 'r', 'w'),
    ],
    loads: ['u', 'v', 'w'],
    transformers: ['ap', 'bq', 'cr'],
    faults: { trunk: { name: '고압선', at: [150, 24] }, far: { name: '변압기', at: [200, 86] }, branch: { name: '인입선', at: [200, 145] } },
  },
};

/** 고장 난 곳을 떼어 낸 뒤 살아 있는 점 */
export function live(net: Net, fault: Fault): Set<string> {
  const on = new Set(net.sources);
  const edges = net.edges.filter((x) => !x.open?.includes(fault));
  for (let grew = true; grew;) {
    grew = false;
    for (const x of edges) if (on.has(x.a) !== on.has(x.b)) { on.add(x.a); on.add(x.b); grew = true; }
  }
  return on;
}
export const supplied = (form: Form, fault: Fault) => NETS[form].loads.filter((l) => live(NETS[form], fault).has(l)).length;

/**
 * 저압뱅킹의 캐스케이딩. 변압기 넷이 저압선 한 줄에 나란하고 저마다 용량의 load 배를 쓰는 구간이 붙어 있다.
 * 둘째 변압기가 고장 나 떨어진다. 구분 퓨즈가 없으면 넷의 부하를 남은 변압기가 고르게 나눈다고 본다.
 * 남은 변압기의 부하가 1(용량)을 넘으면 고장 난 자리에 가까운 것부터 하나씩 끊어진다.
 */
export const BANK_SIZE = 4;
const ORDER = [0, 2, 3];
/** 부동소수점의 나머지를 과부하로 읽지 않는다 */
const EPS = 1e-9;

export interface BankStep {
  /** 일하는 변압기 */
  alive: boolean[];
  /** 전기를 받는 구간 */
  fed: boolean[];
  /** 일하는 변압기 한 대의 부하(용량의 배수). 일하는 것이 없으면 0 */
  each: number;
}

export function cascade(load: number, fuses: boolean): BankStep[] {
  const all = Array.from({ length: BANK_SIZE }, () => true);
  const steps: BankStep[] = [{ alive: all, fed: all, each: load }];
  const alive = all.map((_, k) => k !== 1);
  // 구분 퓨즈가 고장 난 구간의 양옆을 끊으면 그 구간만 꺼지고 나머지는 제 부하만 진다
  if (fuses) return [...steps, { alive, fed: alive, each: load }];
  const share = (on: readonly boolean[]) => { const n = on.filter(Boolean).length; return n ? (BANK_SIZE * load) / n : 0; };
  steps.push({ alive, fed: all, each: share(alive) });
  let now = alive;
  for (const k of ORDER) {
    if (share(now) <= 1 + EPS) break;
    now = now.map((on, i) => on && i !== k);
    const left = now.some(Boolean);
    steps.push({ alive: now, fed: all.map(() => left), each: share(now) });
  }
  return steps;
}
