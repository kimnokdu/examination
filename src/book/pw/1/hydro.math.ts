/** 1-1 그림이 쓰는 식: 이론출력과 효율, 베르누이의 정리 */
export const G = 9.8;

/** 이론출력 [kW]. Q [m³/s], H [m] */
export const theoryPower = (Q: number, H: number): number => G * Q * H;
/** 수차 출력과 발전기 출력 [kW] */
export function outputs(Q: number, H: number, etaT: number, etaG: number) {
  const theory = theoryPower(Q, H);
  return { theory, turbine: theory * etaT, generator: theory * etaT * etaG };
}
/** 마찰이 없을 때 깊이 h [m] 의 구멍에서 나오는 속도 [m/s] */
export const torricelli = (h: number): number => Math.sqrt(2 * G * h);

/** 베르누이 그림의 총수두 [m]: 노즐 끝에서 수면까지의 높이 */
export const HEAD = 80;
/** 노즐 지름 ÷ 관 지름 */
export const NOZZLE_RATIO = 0.4;
/** 수압관의 높이 [m]. s: 취수구(0)에서 노즐 끝(1)까지의 자리 */
export function pipeHeight(s: number): number {
  const u = Math.min(1, Math.max(0, (s - 0.15) / 0.7));
  return 70 * (1 - u);
}
/**
 * 자리 s 의 위치·압력·속도수두 [m]. 손실은 없다고 본다.
 * 노즐을 열면 관 속 속도는 연속의 정리로 (지름비)² 배, 끝에서는 대기압이라 모두 속도수두가 된다.
 */
export function heads(s: number, open: boolean): { z: number; p: number; v: number; speed: number } {
  const z = pipeHeight(s);
  const jet = torricelli(HEAD);
  const speed = !open ? 0 : s >= 1 ? jet : jet * NOZZLE_RATIO ** 2;
  const v = (speed * speed) / (2 * G);
  return { z, v, p: HEAD - z - v, speed };
}
