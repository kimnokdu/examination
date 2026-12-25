/** 직류 전원, 스위치 S, 사이리스터, 저항을 직렬로 이은 회로를 한 차례(0~1) 돌려 본다 */

/** 게이트 펄스를 주는 때 */
export const GATE = [0.22, 0.3] as const;
/** 스위치 S 를 열어 두는 때 */
export const OPEN = [0.62, 0.8] as const;

export interface LatchState {
  closed: boolean;
  gate: boolean;
  on: boolean;
  /** 애노드와 캐소드 사이의 전압(전원 전압 = 1). 이상적인 소자로 보아 켜지면 0 */
  vAK: number;
  /** 애노드 전류(E/R = 1) */
  iA: number;
}

export function latchState(u: number, pulse: boolean): LatchState {
  const closed = u < OPEN[0] || u >= OPEN[1];
  const gate = pulse && u >= GATE[0] && u < GATE[1];
  // 펄스가 시작되면 켜지고, 그 뒤로는 게이트와 관계없이 스위치가 열릴 때까지 켜져 있다
  const on = pulse && u >= GATE[0] && u < OPEN[0];
  return { closed, gate, on, vAK: closed && !on ? 1 : 0, iA: on ? 1 : 0 };
}
