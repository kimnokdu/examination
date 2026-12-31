/** 단상 한 회로로 줄인 계통접지의 회로값. 저항은 그림을 위한 보기 값이다 */
export const U0 = 220;
/** 선도체(전원 포함), 중성선, 되돌아오는 보호도체의 저항[Ω] */
export const R_LINE = 0.2;
export const R_PE = 0.2;
/** TN-C-S 는 되돌아오는 선의 절반이 PEN, 절반이 PE 다 */
export const R_SPLIT_PEN = R_PE / 2;
/** 전원측 접지저항과 IT 의 접지 임피던스(저항으로 보았다)[Ω] */
export const R_SOURCE = 10;
export const R_Z = 21900;
/** 정상 부하의 저항. 선 둘까지 더해 22 Ω, 곧 10 A */
export const R_LOAD = 22 - 2 * R_LINE;

export const SYSTEMS = ['TN-S', 'TN-C', 'TN-C-S', 'TT', 'IT'] as const;
export type System = (typeof SYSTEMS)[number];
/** second: IT 에서 첫 고장을 둔 채 다른 기기의 중성선에 생긴 두 번째 고장 */
export type State = 'normal' | 'fault' | 'second';

export interface Result {
  /** 고장 난 길로 흐르는 전류[A]. 정상이면 0 */
  fault: number;
  /** 외함(1)과 대지 사이의 전압[V] */
  touch: number;
  /** IT 의 두 번째 외함과 대지 사이의 전압[V]. 다른 계통은 외함 1 과 같다 */
  touch2: number;
  /** 두 외함 사이의 전압[V] */
  between: number;
  /** 부하 전류[A] */
  load: number;
  /** 누전차단기의 영상변류기가 느끼는 전류(감싼 선들의 전류의 합)[A] */
  residual: number;
}

/** 외함이 보호도체로 이어져 전류가 흐르지 않으면 두 외함의 전압이 같다 */
const same = (fault: number, touch: number, load: number, residual: number): Result => ({ fault, touch, touch2: touch, between: 0, load, residual });

/** ra: 설비측 접지저항[Ω](TT, IT) */
export function solve(system: System, state: State, ra: number): Result {
  const load = U0 / (R_LOAD + 2 * R_LINE);
  const tn = system === 'TN-S' || system === 'TN-C' || system === 'TN-C-S';
  if (state === 'normal') {
    // 부하 전류가 PEN 을 지나며 생긴 전압강하가 거기 이은 외함에 걸린다. TN-C-S 는 갈라지는 곳까지만 PEN 이다
    const pen = system === 'TN-C' ? R_PE : system === 'TN-C-S' ? R_SPLIT_PEN : 0;
    return same(0, load * pen, load, 0);
  }
  if (tn) {
    const fault = U0 / (R_LINE + R_PE);
    // PEN 은 영상변류기 안을 지나 되돌아오므로 합이 0 이 된다
    return same(fault, fault * R_PE, load, system === 'TN-C' ? 0 : fault);
  }
  if (system === 'TT') {
    const fault = U0 / (R_LINE + ra + R_SOURCE);
    return same(fault, fault * ra, load, fault);
  }
  if (state === 'fault') {
    const fault = U0 / (R_LINE + ra + R_Z);
    return same(fault, fault * ra, load, fault);
  }
  // 두 번째 고장: 외함 1 에서 중성선까지 두 길이 나란하다(보호도체와 외함 2, 대지와 임피던스)
  const short = R_PE + R_LINE;
  const earth = ra + R_Z;
  const fault = U0 / (R_LINE + (short * earth) / (short + earth));
  const leak = (fault * short) / (short + earth);
  // 접지선은 외함 1 에 있다. 외함 2 는 거기서 보호도체의 전압강하만큼 반대쪽으로 내려간다
  const between = (fault - leak) * R_PE;
  // 두 고장점이 모두 같은 누전차단기의 부하측이면 큰 전류는 들어갔다 그대로 나온다
  return { fault, touch: leak * ra, touch2: Math.abs(leak * ra - between), between, load, residual: leak };
}

/** 정격 16 A 과전류차단기가 곧바로 열 만큼 큰 전류의 어림(정격의 10배) */
export const BREAKER = { rated: 16, instant: 160 };
/** 누전차단기의 정격감도전류 보기[A] */
export const RCD = 0.03;
