/**
 * 2극 직류기의 공극 기자력과 자속, 전기자 반작용. 방향의 약속은 dc-emf.math 와 같다(N극은 왼쪽, S극은 오른쪽).
 * 각은 도, x축에서 반시계. 전기자는 발전기든 전동기든 시계 반대 방향으로 돈다. 공극의 값은 전기자에서 바깥으로 나가는 쪽이 +.
 * 크기는 모두 무부하일 때 자극 밑의 값이 1.
 */
import { conductorEmf } from './dc-emf.math';

const RAD = Math.PI / 180;
/** 자극의 절반 폭(도)과 보극의 절반 폭 */
export const TIP = 55;
export const INTER = 11;
/** 부하가 정격일 때 전기자 기자력의 봉우리 */
export const FULL = 0.6;

export interface ReactionParams {
  /** 주자극이 만드는 자속을 셈에 넣는가 */
  main: boolean;
  /** 전기자 전류. 정격이 1 */
  load: number;
  mode: 'generator' | 'motor';
  /** 보상권선, 보극 */
  comp: boolean;
  inter: boolean;
}
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
/** 전류의 방향: 앞으로(+1) 또는 뒤로(−1). 발전기는 기전력과 같고 전동기는 반대다. 브러시가 beta 만큼 옮겨 가면 바뀌는 자리도 옮겨 간다 */
export const currentSign = (deg: number, mode: ReactionParams['mode'], beta = 0) => Math.sign(conductorEmf((deg - beta) * RAD)) * (mode === 'motor' ? -1 : 1);

/** 높이 1인 세모꼴: 90°에서 +1, −90°에서 −1 */
const tri = (d: number) => 1 - Math.abs(wrap(d - 90)) / 90;
export function mainMmf(d: number): number {
  const a = Math.abs(wrap(d));
  return a <= TIP ? 1 : a >= 180 - TIP ? -1 : (90 - a) / (90 - TIP);
}
/** 전기자 전류의 기자력. 브러시 축(여기서는 위아래)에서 가장 크다. 발전기에서는 위쪽이 바깥으로 향한다 */
export const armatureMmf = (d: number, p: Pick<ReactionParams, 'load' | 'mode'>) => FULL * p.load * (p.mode === 'motor' ? -1 : 1) * tri(d);
/** 보상권선: 자극 밑에서 전기자 기자력을 지운다 */
export const compMmf = (d: number, p: ReactionParams) => {
  if (!p.comp) return 0;
  const lim = TIP / 90;
  return -FULL * p.load * (p.mode === 'motor' ? -1 : 1) * Math.max(-lim, Math.min(lim, tri(d)));
};
/** 보극: 위아래의 좁은 자리에서 남은 전기자 기자력을 지운다 */
export function interMmf(d: number, p: ReactionParams): number {
  if (!p.inter) return 0;
  const at = Math.abs(wrap(d - 90)) < 90 ? 90 : -90;
  return -(armatureMmf(at, p) + compMmf(at, p)) * under(d);
}
/** 보극 밑이면 1, 끝에서 10°에 걸쳐 부드럽게 0이 된다 */
function under(d: number): number {
  const x = Math.min(1, Math.max(0, (Math.min(Math.abs(wrap(d - 90)), Math.abs(wrap(d + 90))) - INTER) / 10));
  return (1 + Math.cos(Math.PI * x)) / 2;
}
/** 위쪽 보극의 극성. 안쪽으로 미는 극이 N극. 부하가 없으면 자화되지 않는다 */
export const interPole = (p: ReactionParams): 'N' | 'S' | null => { const f = interMmf(90, p); return f < 0 ? 'N' : f > 0 ? 'S' : null; };
export const totalMmf = (d: number, p: ReactionParams) => (p.main ? mainMmf(d) : 0) + armatureMmf(d, p) + compMmf(d, p) + interMmf(d, p);

/** 자극 끝의 철이 포화하는 정도: 세진 쪽은 약해진 쪽보다 덜 변한다 */
const saturate = (f: number) => f / (1 + Math.abs(f / 1.35) ** 6) ** (1 / 6);
const UNIT = saturate(1);
/** 자극을 벗어나면 공극이 넓어져 자속이 준다 */
function permeance(d: number, inter: boolean): number {
  const a = Math.abs(wrap(d));
  const out = Math.max(0, Math.min(a, 180 - a) - TIP);
  const free = 1 / (1 + out / 5);
  return inter ? free + (0.7 - free) * under(d) : free;
}
/** 둘레를 펼친 그래프의 왼쪽 끝과 오른쪽 끝의 각. 위쪽(90°)이 한가운데이고, N극이 왼쪽이라 3D의 앞모습과 좌우가 같다 */
export const UNROLL = [270, -90] as const;
/** 공극의 자속밀도(바깥쪽이 +) */
export const gapField = (d: number, p: ReactionParams) => (permeance(d, p.inter) * saturate(totalMmf(d, p))) / UNIT;

/** 전기적 중성축이 위쪽 기하학적 중성축에서 옮겨 간 각(도). +가 도는 쪽 */
export function neutralShift(p: ReactionParams): number {
  let [lo, hi] = [90 - 34.9, 90 + 34.9];
  const f = (d: number) => totalMmf(d, { ...p, main: true });
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2 - 90;
}
/** 1극당 자속. 무부하일 때가 1 */
export function poleFlux(p: ReactionParams): number {
  const sum = (q: ReactionParams) => { let s = 0; for (let d = -89.75; d < 90; d += 0.5) s += gapField(d, q); return s; };
  return sum({ ...p, main: true }) / sum({ ...p, main: true, load: 0 });
}

export type P2 = readonly [number, number];
export const ROTOR = 1;
const [GAP, ROOT, POLE_H] = [1.12, 2.0, 0.55];
const HARMONICS = 25;
/**
 * 자력선. 전기자 속은 둘레의 자속밀도에서 시작해 라플라스 방정식의 풀이(r^n cos nθ, r^n sin nθ)를 따라간다.
 * 자극 밑의 자속만 그리고, 자극 속은 모양만 매끄럽게 잇는다. 선은 자속이 흐르는 쪽으로 이어진 점들이다.
 */
export function fluxLines(p: ReactionParams, count = 9): { pts: P2[]; closed: boolean }[] {
  const inPole = (d: number) => Math.min(Math.abs(wrap(d)), 180 - Math.abs(wrap(d))) <= TIP;
  const N = 720;
  const br = Array.from({ length: N }, (_, i) => { const d = ((i + 0.5) * 360) / N; return inPole(d) ? gapField(d, p) : 0; });
  const mean = br.reduce((a, b) => a + b, 0) / N;
  const [c, s] = [new Float64Array(HARMONICS + 1), new Float64Array(HARMONICS + 1)];
  for (let n = 1; n <= HARMONICS; n++) for (let i = 0; i < N; i++) { const t = ((i + 0.5) * 2 * Math.PI) / N; c[n] += (2 / N) * (br[i] - mean) * Math.cos(n * t); s[n] += (2 / N) * (br[i] - mean) * Math.sin(n * t); }
  const field = ([x, y]: P2): P2 => {
    const [r, t] = [Math.hypot(x, y), Math.atan2(y, x)];
    let [fr, ft] = [0, 0];
    for (let n = 1; n <= HARMONICS; n++) { const k = r ** (n - 1); const [a, b] = [Math.cos(n * t), Math.sin(n * t)]; fr += k * (c[n] * a + s[n] * b); ft += k * (-c[n] * b + s[n] * a); }
    return [fr * Math.cos(t) - ft * Math.sin(t), fr * Math.sin(t) + ft * Math.cos(t)];
  };
  // 들어오는 자속을 똑같은 몫으로 나눈 자리에서 떠난다
  const into = br.map((b) => Math.max(0, -b));
  const all = into.reduce((a, b) => a + b, 0);
  if (all < 1e-6) return [];
  const starts: number[] = [];
  let acc = 0;
  for (let j = 0, k = 0; j < N; j++) { const i = (j + N / 4) % N; acc += into[i]; while (k < count && acc >= (all * (k + 0.5)) / count) { starts.push(((i + 0.5) * 360) / N); k++; } }
  return starts.map((d) => {
    let q: P2 = [0.995 * Math.cos(d * RAD), 0.995 * Math.sin(d * RAD)];
    const inside: P2[] = [q];
    const h = 0.02;
    for (let i = 0; i < 400; i++) {
      const unit = (v: P2): P2 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; };
      const a = unit(field(q));
      const b = unit(field([q[0] + (a[0] * h) / 2, q[1] + (a[1] * h) / 2]));
      q = [q[0] + b[0] * h, q[1] + b[1] * h];
      if (Math.hypot(...q) >= ROTOR) break;
      if (i % 3 === 2) inside.push(q);
    }
    const e = Math.atan2(q[1], q[0]) / RAD;
    if (p.main) {
      // 자극 뿌리에서는 선이 고르게 선다
      const root = (deg: number, side: 1 | -1): P2[] => {
        const y = (POLE_H * Math.sin(deg * RAD)) / Math.sin(TIP * RAD);
        return [[GAP * Math.cos(deg * RAD), GAP * Math.sin(deg * RAD)], [side * 1.55, (y + GAP * Math.sin(deg * RAD)) / 2], [side * ROOT, y]];
      };
      return { pts: [...root(d, -1).reverse(), ...inside, ...root(e, 1)], closed: false };
    }
    // 전기자 자속만 있을 때는 자극 속을 지나 제자리로 돌아온다
    const side = Math.cos(e * RAD) >= 0 ? 0 : 180;
    const from = wrap(e - side), half = Math.max(Math.abs(from), 1);
    const loop: P2[] = Array.from({ length: 13 }, (_, i) => { const a = from * (1 - (2 * i) / 12); const r = GAP + 0.62 * (half / TIP) * Math.cos((a / half) * (Math.PI / 2)); return [r * Math.cos((a + side) * RAD), r * Math.sin((a + side) * RAD)]; });
    return { pts: [...inside, ...loop], closed: true };
  });
}

/** 브러시를 beta(전기각, 도) 옮겼을 때 1극당 전기자 기자력의 몫. 둘을 더하면 1 */
export const demagShare = (beta: number) => (2 * beta) / 180;
export const crossShare = (beta: number) => 1 - demagShare(beta);
/** 그 도체의 전류가 감자 쪽인가. 옮긴 각의 두 배 안(위와 아래)에 든 도체다 */
export const isDemag = (d: number, beta: number) => Math.min(Math.abs(wrap(d - 90)), Math.abs(wrap(d + 90))) < Math.abs(beta);
/** 도체 무리가 축에 만드는 자계의 방향(크기는 뜻이 없다) */
export function groupField(beta: number, mode: ReactionParams['mode'], want: 'demag' | 'cross'): P2 {
  let [x, y] = [0, 0];
  for (let d = 2.5; d < 360; d += 5) {
    if (isDemag(d, beta) !== (want === 'demag')) continue;
    const i = currentSign(d, mode, beta);
    // 전류 i ẑ 가 (cos d, sin d) 에 있을 때 가운데의 자계: ẑ × (−r̂) = (sin d, −cos d)
    x += i * Math.sin(d * RAD); y -= i * Math.cos(d * RAD);
  }
  return [x, y];
}
