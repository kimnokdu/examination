/** 서보모터: 회전자의 모양과 관성, 2상 서보모터의 토크 */

/** 기준 회전자(지름 1, 길이 1)와 토크가 같게 D²L 을 묶으면 길이가 정해진다 */
export const lengthOf = (d: number) => 1 / d ** 2;
/** 기준을 1로 본 관성모멘트. J ∝ D⁴L */
export const inertia = (d: number) => d ** 4 * lengthOf(d);
/** 기준 회전자가 반 바퀴를 가는 데 걸리는 시간(그림의 초) */
export const BASE_TIME = 2.4;
/** 같은 토크로 앞 절반은 밀고 뒤 절반은 잡을 때 걸리는 시간. 시간 = 2√(각/각가속도) ∝ √J */
export const moveTime = (d: number) => BASE_TIME * Math.sqrt(inertia(d));
export const SERVO_PERIOD = 6;
/** 명령: 0초에 180°로, 3초에 다시 0°로. 때 t 의 각(도) */
export function servoAngle(t: number, d: number): number {
  const q = ((t % SERVO_PERIOD) + SERVO_PERIOD) % SERVO_PERIOD;
  const back = q >= SERVO_PERIOD / 2;
  const u = Math.min(1, (back ? q - SERVO_PERIOD / 2 : q) / moveTime(d));
  const s = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
  return 180 * (back ? 1 - s : s);
}

/** 슬립 s 에서의 토크. 평형 2상일 때 최대 토크를 1로 본다. sm 은 최대 토크의 슬립 */
export const balanced = (s: number, sm: number) => (s === 0 ? 0 : 2 / (s / sm + sm / s));
/** 제어전압이 기준전압의 k 배일 때. 도는 자계를 정방향 (1+k)/2 와 역방향 (1−k)/2 로 나눈다. n 은 동기속도에 대한 속도 */
export const servoTorque = (n: number, k: number, sm: number) => ((1 + k) / 2) ** 2 * balanced(1 - n, sm) - ((1 - k) / 2) ** 2 * balanced(1 + n, sm);
export const SM = { low: 0.2, high: 2 } as const;
/** 마찰 부하: 처음부터 조금, 빨라지면 조금 더 */
export const LOAD = 0.05;
/** 돌고 있던 모터가 머무는 속도. 마찰을 이기는 곳이 없으면 0 */
export function running(k: number, sm: number): number {
  for (let n = 1; n >= 0; n -= 0.001) if (servoTorque(n, k, sm) >= LOAD) return n;
  return 0;
}
