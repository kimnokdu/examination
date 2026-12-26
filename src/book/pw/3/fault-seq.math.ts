/**
 * 발전기 단자(또는 고장점에서 본 계통)의 고장을 대칭분으로 셈한다. 임피던스는 모두 리액턴스이고 고장 임피던스는 0 이다.
 * 기전력 E_a = 1∠0°, 정상 리액턴스 X_1 = 1 로 본 값이라 전류 1 은 3상 단락전류, 전압 1 은 평소의 상전압이다.
 */
import { addC, complex, divC, magnitude, mulC, type Complex } from '../../cc/1/complex.math';
import { join, type Three } from '../../cc/1/sequence.math';

export type Kind = 'lg' | 'll' | 'llg' | 'lll';
export const KINDS: readonly { value: Kind; label: string }[] = [
  { value: 'lg', label: '1선 지락' }, { value: 'll', label: '선간 단락' }, { value: 'llg', label: '2선 지락' }, { value: 'lll', label: '3상 단락' },
];
const ZERO = complex(0);
const neg = (z: Complex): Complex => ({ re: -z.re, im: -z.im });
const par = (a: Complex, b: Complex) => divC(mulC(a, b), addC(a, b));

/** z0 에는 중성점 임피던스의 3배를 더해 넣는다. 전류와 전압은 [영상, 정상, 역상] 순 */
export function solve(kind: Kind, z0: Complex, z1: Complex, z2: Complex, e: Complex = complex(1)) {
  let i: Three;
  if (kind === 'lg') { const x = divC(e, addC(addC(z0, z1), z2)); i = [x, x, x]; }
  else if (kind === 'll') { const x = divC(e, addC(z1, z2)); i = [ZERO, x, neg(x)]; }
  else if (kind === 'llg') {
    const i1 = divC(e, addC(z1, par(z0, z2)));
    const v = addC(e, neg(mulC(z1, i1))); // 세 회로의 전압이 같다
    i = [neg(divC(v, z0)), i1, neg(divC(v, z2))];
  } else i = [ZERO, divC(e, z1), ZERO];
  // 발전기의 기본식. 2선 지락이 아니어도 V_0 = −Z_0 I_0, V_1 = E_a − Z_1 I_1, V_2 = −Z_2 I_2
  const v: Three = [neg(mulC(z0, i[0])), addC(e, neg(mulC(z1, i[1]))), neg(mulC(z2, i[2]))];
  return { i, v, phaseI: join(i), phaseV: join(v) };
}

/** X_1 = X_2 = 1, X_0 = k 일 때. 중성점 리액턴스 X_n 은 k 에 3X_n 을 더한다 */
export const reactance = (kind: Kind, k: number) => solve(kind, complex(0, k), complex(0, 1), complex(0, 1));

/** 고장의 크기를 견주는 값: 고장 난 상의 전류, 지락전류 3I_0, 건전상 전압 */
export function compare(k: number, n = 0) {
  return KINDS.map(({ value, label }) => {
    const s = reactance(value, k + 3 * n);
    return { kind: value, label, phase: Math.max(...s.phaseI.map(magnitude)), ground: 3 * magnitude(s.i[0]) };
  });
}
/** 1선 지락 때 건전상의 대지전압(평소의 배수). 대칭분은 대지에 대한 값이라 중성점이 뜨는 몫까지 들어 있다 */
export const healthy = (k: number, n = 0) => {
  const s = reactance('lg', k + 3 * n);
  return magnitude(s.phaseV[1]);
};
