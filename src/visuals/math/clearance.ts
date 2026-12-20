/** 160 kV 초과분의 10 kV 단수(단수 계산은 올림) */
export const specialHvSteps = (kv: number): number => Math.max(0, Math.ceil((kv - 160) / 10 - 1e-9));

/** KEC 333.7 특고압 가공전선 지표상 높이(일반 장소 / 산지 등 사람이 쉽게 들어갈 수 없는 곳) */
export function specialHvHeight(kv: number, mountain = false): number {
  if (kv <= 35) return 5;
  const base = mountain ? 5 : 6;
  if (kv <= 160) return base;
  return Math.round((base + specialHvSteps(kv) * 0.12) * 100) / 100;
}
