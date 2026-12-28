import { extinction } from './arc.math';

/** 정격전압 [kV]와 정격차단전류 [kA]의 보기 */
export const VOLTS = [7.2, 25.8, 170] as const;
export const AMPS = [12.5, 25, 40, 50] as const;
/** 정격투입전류(파고값)는 정격차단전류의 대략 2.5배 */
export const MAKE = 2.5;
/** 보기로 잡은 개극시간 [주기] 과 정격차단시간 [주기] */
export const OPENING = 2;
export const RATED_CYCLES = 3;
export const HZ = 60;

/** 정격차단용량 [MVA] = √3 × 정격전압 [kV] × 정격차단전류 [kA] */
export const capacity = (kv: number, ka: number) => Math.sqrt(3) * kv * ka;
export const making = (ka: number) => MAKE * ka;
export const ms = (cycles: number) => (cycles / HZ) * 1000;

/** 트립코일이 여자될 때의 위상(도)에 따라 개극시간, 아크시간, 차단시간 [주기] 을 낸다 */
export function breaking(deg: number) {
  const trip = deg / 360;
  const sep = trip + OPENING;
  const arc = extinction(sep) - sep;
  return { trip, sep, end: sep + arc, opening: OPENING, arc, total: OPENING + arc };
}
