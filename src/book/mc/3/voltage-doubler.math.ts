/**
 * 배전압 정류(이상적인 다이오드). 전원 √2E·sin(wt) 가 + 인 쪽에서 C1 을, − 인 쪽에서 C2 를 채운다.
 * 전압은 √2E 를 1 로 잰다. tau = ωRC (R 은 부하, C 는 콘덴서 하나). Infinity 면 부하가 없다.
 */
export interface DoublerSample {
  s: number; v1: number; v2: number; d1: boolean; d2: boolean;
  /** 이 걸음에서 콘덴서 전압이 바뀐 양. + 면 채워지는 중(그림에서 전류가 아래로), − 면 내어 주는 중(위로) */
  dv1: number; dv2: number;
}
export const STEPS_PER_CYCLE = 1440;

/** 몇 주기 돌려 자리 잡은 마지막 한 주기 */
export function doublerCycle(tau: number, cycles = 30): DoublerSample[] {
  const dw = (Math.PI * 2) / STEPS_PER_CYCLE;
  let [v1, v2] = [0, 0];
  const out: DoublerSample[] = [];
  for (let i = 0; i <= cycles * STEPS_PER_CYCLE; i++) {
    const s = Math.sin(i * dw);
    const [was1, was2] = [v1, v2];
    // 부하 전류는 직렬인 두 콘덴서를 똑같이 비운다
    const drop = i ? ((v1 + v2) / tau) * dw : 0;
    v1 -= drop; v2 -= drop;
    const d1 = s > v1 + 1e-12;
    const d2 = -s > v2 + 1e-12;
    if (d1) v1 = s;
    if (d2) v2 = -s;
    if (i >= (cycles - 1) * STEPS_PER_CYCLE && i < cycles * STEPS_PER_CYCLE) out.push({ s, v1, v2, d1, d2, dv1: v1 - was1, dv2: v2 - was2 });
  }
  return out;
}

type Pt = readonly [number, number];
/** 그림의 전류 길. 점은 그림의 좌표이고 전원의 동그라미는 x = 167~193 에 있다. load 는 부하 전류(작은 점) */
export interface FlowPath { pts: Pt[]; load: boolean }
const CHARGE1: Pt[] = [[164, 100], [130, 100], [130, 35], [230, 35], [230, 100], [196, 100]];
const CHARGE2: Pt[] = [[196, 100], [230, 100], [230, 165], [130, 165], [130, 100], [164, 100]];
/** D1 이 켜졌을 때의 부하 전류: 전원 → D1 → R → C2 → 전원 */
const LOAD_D1: Pt[] = [[164, 100], [130, 100], [130, 35], [310, 35], [310, 165], [230, 165], [230, 100], [196, 100]];
/** D2 가 켜졌을 때: 전원 → C1 → R → D2 → 전원 */
const LOAD_D2: Pt[] = [[196, 100], [230, 100], [230, 35], [310, 35], [310, 165], [130, 165], [130, 100], [164, 100]];
/** 둘 다 막았을 때: 직렬인 두 콘덴서가 R 에 준다 */
const LOAD_OFF: Pt[] = [[230, 35], [310, 35], [310, 165], [230, 165], [230, 100], [230, 35]];

/** 그 순간의 전류 길. 부하가 없으면 자리 잡은 뒤에는 전류가 없다 */
export function doublerPaths(x: DoublerSample, loaded: boolean): FlowPath[] {
  if (!loaded) return [];
  const load = (pts: Pt[]): FlowPath => ({ pts, load: true });
  // 꼭대기를 막 지나면 다이오드가 아직 켜져 있어도 그쪽 콘덴서가 조금 내어 준다
  if (x.d1) return [load(LOAD_D1), x.dv1 > 0 ? { pts: CHARGE1, load: false } : load([[230, 100], [230, 35]])];
  if (x.d2) return [load(LOAD_D2), x.dv2 > 0 ? { pts: CHARGE2, load: false } : load([[230, 165], [230, 100]])];
  return [load(LOAD_OFF)];
}
