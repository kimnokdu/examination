/**
 * 교류 차단기가 전류를 끊는 차례. 시간은 주기(60 Hz 면 1/60초) 단위다.
 * 지상 90°인 고장전류 i = −cos 2πτ, 전원 전압 v = sin 2πτ (모두 최댓값을 1로 둔다).
 * 접점이 벌어지면 아크가 나고, 전류는 아크를 거쳐 그대로 흐르다가 0점에서만 꺼진다.
 */
export const current0 = (t: number) => -Math.cos(2 * Math.PI * t);
export const source = (t: number) => Math.sin(2 * Math.PI * t);

/** 벌어진 뒤 이만큼은 지나야 틈이 넉넉해 0점에서 꺼진 채 남는다(보기로 잡은 값) */
export const MIN_ARC = 0.15;
/** 접점이 다 벌어지기까지의 시간(보기) */
export const STROKE = 0.45;

/** t 뒤의 첫 전류 0점. 0점은 0.25, 0.75, 1.25, … 다 */
export const nextZero = (t: number) => Math.ceil((t - 0.25) * 2 - 1e-9) / 2 + 0.25;
/** sep 에서 접점이 벌어졌을 때 아크가 꺼지는 때 */
export const extinction = (sep: number, minArc = MIN_ARC) => nextZero(sep + minArc);

export interface Instant {
  /** 접점 사이의 틈(다 벌어지면 1) */
  gap: number;
  arc: boolean;
  /** 접점을 지나는 전류 */
  i: number;
  /** 접점 양단의 전압. 닫혀 있거나 아크가 이어지면 0 */
  v: number;
}

/** 끊긴 뒤 접점 전압이 전원 전압을 향해 흔들리며 다가가는 빠르기와 흔들림(보기) */
const DECAY = 0.07;
const RING = 6;

export function at(t: number, sep: number): Instant {
  const end = extinction(sep);
  const gap = Math.max(0, Math.min(1, (t - sep) / STROKE));
  if (t < end) return { gap, arc: t >= sep, i: current0(t), v: 0 };
  const d = t - end;
  return { gap, arc: false, i: 0, v: source(t) - source(end) * Math.exp(-d / DECAY) * Math.cos(2 * Math.PI * RING * d) };
}
