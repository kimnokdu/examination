/**
 * 단상 반발 전동기의 셈. 회전자의 저항과 누설을 무시한 기계다.
 * α 는 고정자 권선의 축에서 잰 브러시 축의 각(도, 반시계 +), n 은 속도(동기속도 = 1).
 * 자화리액턴스를 1 로 두고, 고정자의 누설리액턴스는 그 0.25배로 잡았다.
 */
export const LEAK = 0.25;
const sin = (d: number) => Math.sin((d * Math.PI) / 180);
const cos = (d: number) => Math.cos((d * Math.PI) / 180);

/** 고정자 전류가 같을 때의 토크(45°에서 1)와 회전자 전류(0°에서 1) */
export const torqueI = (a: number) => sin(2 * a);
export const rotorCurrent = (a: number) => Math.abs(cos(a));

/** 전압이 일정할 때. 고정자 1차에서 본 임피던스는 j LEAK + sinα (n cosα + j sinα) */
export function atVoltage(a: number, n: number) {
  const [r, x] = [n * sin(a) * cos(a), LEAK + sin(a) ** 2];
  const I = 1 / Math.hypot(r, x);
  return { I, T: I * I * sin(a) * cos(a), pf: r / Math.hypot(r, x) };
}

/** 단상 분권 전동기의 계자: 저항 10 Ω, 리액턴스 100 Ω. k 는 직렬 콘덴서가 상쇄한 비율(0~1). 늦은 각(도) */
export const FIELD = { R: 10, X: 100 } as const;
export const fieldLag = (k: number) => (Math.atan2(FIELD.X * (1 - k), FIELD.R) * 180) / Math.PI;
/** 전류와 자속의 크기가 같을 때, 위상이 맞은 경우에 견준 평균 토크 */
export const meanTorque = (lag: number) => cos(lag);
