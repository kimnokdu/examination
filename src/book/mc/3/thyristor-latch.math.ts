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

/** 그림 아래의 설명. 고른 단추(pulse)와 그때까지 켜진 적이 있는지에 따라 정해진다 */
export function latchText(u: number, pulse: boolean): string {
  const s = latchState(u, pulse);
  const fired = pulse && u >= GATE[0];
  if (!s.closed) return fired ? '스위치를 열어 전류가 끊겼다. 전류가 0이 되니 사이리스터가 꺼진다.' : '스위치가 열려 전압도 걸리지 않는다. 사이리스터는 처음부터 켜진 적이 없다.';
  if (s.gate) return '게이트에 잠깐 전류를 넣었다. 사이리스터가 켜진다.';
  if (s.on) return '게이트 전류를 없앴는데도 계속 켜져 있다.';
  if (fired) return '전압이 다시 걸려도 꺼진 채다. 켜려면 게이트 펄스가 또 있어야 한다.';
  return '순방향 전압이 걸려 있어도 게이트 신호가 없으면 막고 있다.';
}
