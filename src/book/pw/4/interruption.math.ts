// 첫 봉우리까지 걸리는 시간을 1로 둔다.
export const trv = (u: number) => 1 - Math.cos(Math.PI * u);
export const strength = (u: number, fast: boolean) => Math.min(2.5, u * (fast ? 2.5 : 2));
export function gapState(u: number, fast: boolean) {
  // 느린 직선 2u와 1−cos(πu)의 첫 양의 교점은 0.5
  const failed = !fast && u >= 0.5;
  const gap = 48 * Math.min(1, Math.max(0, u + 1));
  const arc = gap > 0 && (u < 0 || failed);
  return { failed, gap, arc, voltage: u < 0 || failed ? 0 : trv(u) };
}

export function duty(high: boolean) {
  const rests = high ? [0.3, 180] : [180, 180];
  return { rests, total: rests[0] + rests[1] };
}

export function poleState(single: boolean, permanent: boolean, phase: number, step: number) {
  const affected = !single || phase === 0;
  const open = (affected && step === 1) || (permanent && step === 3);
  const fault = phase === 0 && (step === 0 || (permanent && step === 2));
  return open ? '개방' : fault ? '고장전류' : '연결';
}

// 전원 측 등가 인덕턴스 1 mH, 정전용량은 nF, 시간은 μs
export const peakTime = (nf: number) => Math.PI * Math.sqrt(nf);
