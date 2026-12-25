/** 극성시험: U와 마주 보는 2차 단자를 잇고, 남은 두 단자(V와 그 맞은편) 사이를 잰다 */
export type Polarity = 'sub' | 'add';

/** 마주 보는 단자의 이름: [U와 마주 보는 것(위), V와 마주 보는 것(아래)] */
export const facing = (kind: Polarity): ['u' | 'v', 'u' | 'v'] => (kind === 'sub' ? ['u', 'v'] : ['v', 'u']);

/**
 * 이은 점을 0으로 둔 단자의 전위(어느 한 순간). U는 V보다 v1 높고, u는 v보다 v2 높다.
 */
export function potentials(kind: Polarity, v1: number, v2: number) {
  const top = facing(kind)[0];
  return { U: 0, V: -v1, u: top === 'u' ? 0 : v2, v: top === 'v' ? 0 : -v2 };
}

/** 전압계가 읽는 값 */
export function reading(kind: Polarity, v1: number, v2: number) {
  const p = potentials(kind, v1, v2);
  return Math.abs(p[facing(kind)[1]] - p.V);
}
