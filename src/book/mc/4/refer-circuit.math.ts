/** 임피던스 환산. a 는 권수비 N₁/N₂ */
export const referToPrimary = (z2: number, a: number) => a * a * z2;
export const referToSecondary = (z1: number, a: number) => z1 / (a * a);

/** 그림의 변압기: 2차 단자 200 V 에 저항 부하 4 Ω, 여자전류는 무시 */
export const SAMPLE = { a: 10, r1: 3, x1: 5, r2: 0.03, x2: 0.05, load: 4, v2: 200 };

export type View = 'real' | 'primary' | 'secondary';

/** 그 보기에서 회로에 적는 값. v1·i 는 [왼쪽 고리(전원 쪽), 오른쪽 고리(부하 쪽)] */
export function circuitValues(view: View) {
  const { a, r1, x1, r2, x2, load, v2 } = SAMPLE;
  const i2 = v2 / load;
  const i1 = i2 / a;
  const v1 = Math.hypot(a * v2 + i1 * (r1 + referToPrimary(r2, a)), i1 * (x1 + referToPrimary(x2, a)));
  const up = view === 'primary';
  const down = view === 'secondary';
  return {
    v1: down ? v1 / a : v1,
    r1: down ? referToSecondary(r1, a) : r1,
    x1: down ? referToSecondary(x1, a) : x1,
    r2: up ? referToPrimary(r2, a) : r2,
    x2: up ? referToPrimary(x2, a) : x2,
    load: up ? referToPrimary(load, a) : load,
    i1: down ? i2 : i1,
    i2: up ? i1 : i2,
  };
}

/** 두 저항의 동손. 어느 쪽으로 환산해도 같다 */
export function copperLoss(view: View): [number, number] {
  const v = circuitValues(view);
  return [v.i1 ** 2 * v.r1, v.i2 ** 2 * v.r2];
}

/** 변압기 기호가 서는 자리(가로 좌표): 가운데, 부하 바로 앞, 전원 바로 뒤 */
export const AT: Record<View, number> = { real: 185, primary: 315, secondary: 55 };
/** 직렬 소자 넷의 가로 자리 */
export const PART_X = { r1: 92, x1: 142, r2: 228, x2: 278 };

/** 화면에 적는 수 */
export const num = (x: number) => String(Number(x.toFixed(x < 1 ? 2 : x < 10 ? 1 : 0)));

/**
 * 변압기 기호가 tx 에 있을 때 회로에 적는 것.
 * 옮기는 동안에는 기호의 왼쪽이 1차, 오른쪽이 2차 값이다. 끝까지 옮기면 merged 가 그 보기가 되어
 * 기호를 지우고, 회로 전체(전원과 부하까지)를 한쪽 값으로 적는다.
 */
export function circuitAt(view: View, tx: number) {
  const merged: 'primary' | 'secondary' | null = view !== 'real' && Math.abs(tx - AT[view]) < 0.5 ? view : null;
  const pri = circuitValues('real');
  const sec = circuitValues('secondary');
  const up = circuitValues('primary');
  const onPrimary = (x: number) => (merged ? merged === 'primary' : x < tx);
  const element = (key: keyof typeof PART_X) => {
    const own = key.endsWith('1') ? 1 : 2;
    const primary = onPrimary(PART_X[key]);
    const ohm = primary ? up[key] : sec[key];
    const base = `${key[0]}_${own}`;
    const name = primary === (own === 1) ? base : primary ? `a²${base}` : `${base}/a²`;
    return { key, x: PART_X[key], name, ohm };
  };
  return {
    merged,
    parts: (['r1', 'x1', 'r2', 'x2'] as const).map(element),
    source: merged === 'secondary' ? { name: 'V₁/a', volt: sec.v1.toFixed(1) } : { name: 'V₁', volt: pri.v1.toFixed(0) },
    load: merged === 'primary' ? { name: 'a²R', ohm: up.load } : { name: 'R', ohm: pri.load },
    /** 고리마다의 전류. 기호를 지우면 고리는 하나다 */
    currents: merged === 'primary' ? [up.i1] : merged === 'secondary' ? [sec.i2] : [pri.i1, pri.i2],
  };
}
