/**
 * 전력퓨즈가 단락전류를 끊는 셈. 저항을 뺀 유도성 회로에서, 전류가 0에서 오르기 시작하는 대칭 고장(전원 전압이 최댓값인 때)으로 둔다.
 * 예상 전류(퓨즈가 없을 때) i = I_m sin ωt. 퓨즈 소자는 ∫i² dt 가 정해진 값이 되면 녹는다.
 * 한류형은 녹은 뒤 아크 전압이 전원 전압보다 높아져 전류를 억지로 0으로 누르고, 비한류형은 다음 전류 0점까지 그대로 흐른다.
 */
export const HZ = 60;
const W = 2 * Math.PI * HZ;
export const HALF = 1 / (2 * HZ);
/** 소자가 녹는 데 드는 ∫i² dt [A²s] (보기) */
export const MELT = 2e4;
/** 한류형의 아크 전압 ÷ 전원 전압 최댓값 (보기) */
export const ARC_RATIO = 1.6;
export type Kind = 'limiting' | 'expulsion';

/** 0 부터 t 까지의 ∫(I_m sin ωt)² dt */
export const heat = (im: number, t: number) => (im * im * (t - Math.sin(2 * W * t) / (2 * W))) / 2;

/** 용단시간 [s]. rms 는 예상 단락전류의 실효값 [kA] */
export function melting(rms: number): number {
  const im = rms * 1000 * Math.SQRT2;
  let [a, b] = [0, 1];
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (heat(im, m) < MELT) a = m; else b = m; }
  return b;
}

const limited = (t: number, tm: number) => Math.sin(W * t) - ARC_RATIO * W * (t - tm);

export function breaking(kind: Kind, rms: number) {
  const tm = melting(rms);
  let te: number;
  if (kind === 'expulsion') te = Math.ceil(tm / HALF - 1e-9) * HALF;
  else {
    let [a, b] = [tm, tm + HALF];
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (limited(m, tm) > 0) a = m; else b = m; }
    te = b;
  }
  /** 통과전류의 파고값 ÷ 예상 파고값. 한류형은 녹는 때부터 줄어든다 */
  const top = tm >= HALF / 2 ? 1 : Math.sin(W * (kind === 'limiting' ? tm : Math.min(te, HALF / 2)));
  return { tm, te, arc: te - tm, peak: top };
}

/** 때 t [s] 의 전류(예상 파고값이 1)와 퓨즈 양단 전압(전원 전압 최댓값이 1). 전원 전압은 cos ωt */
export function at(kind: Kind, rms: number, t: number) {
  const { tm, te } = breaking(kind, rms);
  const v = Math.cos(W * t);
  if (t < tm) return { i: Math.sin(W * t), v: 0, source: v, phase: 'on' as const };
  if (t < te) {
    // 아크 전압은 전류와 같은 부호로 걸린다
    return kind === 'limiting'
      ? { i: limited(t, tm), v: ARC_RATIO, source: v, phase: 'arc' as const }
      : { i: Math.sin(W * t), v: 0, source: v, phase: 'arc' as const };
  }
  return { i: 0, v, source: v, phase: 'off' as const };
}

/** 3D 퓨즈의 한 번 동작. phase 0~1 을 느리게 늘여 그린다: 평소 - 단락전류로 뜨거워짐 - 녹아 아크 - 끊김 */
export const FUSE_FAULT = 0.3;
export const FUSE_MELT = 0.5;
export const FUSE_CLEAR = 0.7;
export type FuseStage = 'normal' | 'heating' | 'arc' | 'open';
export function fuseStage(phase: number) {
  const stage: FuseStage = phase < FUSE_FAULT ? 'normal' : phase < FUSE_MELT ? 'heating' : phase < FUSE_CLEAR ? 'arc' : 'open';
  return {
    stage,
    flows: stage !== 'open',
    arc: stage === 'arc',
    /** 좁은 목이 녹아 없어졌는가 */
    melted: phase >= FUSE_MELT,
    /** 소자의 뜨거움(0~1) */
    heat: stage === 'heating' ? (phase - FUSE_FAULT) / (FUSE_MELT - FUSE_FAULT) : stage === 'arc' ? 1 : 0,
  };
}
/** 넓은 띠가 좁은 목에 견주어 달아오르는 정도 */
export const WIDE_HEAT = 0.2;

/** 화면에 적는 시간 [ms]. 전차단시간을 먼저 반올림하고 아크시간은 그 차로 내어, 적은 값끼리 셈이 맞게 한다 */
export function shown(kind: Kind, rms: number) {
  const b = breaking(kind, rms);
  const melt = Math.round(b.tm * 1e5);
  const total = Math.round(b.te * 1e5);
  return { melt: melt / 100, arc: (total - melt) / 100, total: total / 100 };
}
