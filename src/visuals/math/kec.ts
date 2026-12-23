export type VoltageClass = '저압' | '고압' | '특고압';

/** KEC 111.1 전압의 구분 */
export function voltageClassOf(kind: 'ac' | 'dc', volts: number): VoltageClass {
  if (volts <= (kind === 'ac' ? 1000 : 1500)) return '저압';
  return volts <= 7000 ? '고압' : '특고압';
}

/** KEC 142.3.2 보호도체 최소 단면적 [mm²] (선도체와 같은 재질) */
export const peMinSize = (s: number): number => (s <= 16 ? s : s <= 35 ? 16 : s / 2);

const STANDARD_SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
/** 계산값 이상인 가장 작은 공칭 단면적 [mm²] */
export const nextStandardSize = (s: number): number => STANDARD_SIZES.find((v) => v >= s - 1e-9) ?? s;

/** KEC 132 전로의 절연내력. k: 최대사용전압에 곱하는 배수, min: 최저 시험전압 [kV](없으면 0). 배수가 큰 것부터 */
export const WITHSTAND = {
  upTo7: { name: '7 kV 이하', k: 1.5, min: 0 },
  upTo60: { name: '7 kV 초과 60 kV 이하', k: 1.25, min: 10.5 },
  over60: { name: '60 kV 초과 비접지식', k: 1.25, min: 0 },
  over60Grounded: { name: '60 kV 초과 접지식', k: 1.1, min: 75 },
  multi: { name: '25 kV 이하 다중접지식', k: 0.92, min: 0 },
  over60Direct: { name: '60 kV 초과 직접접지식', k: 0.72, min: 0 },
  station170: { name: '170 kV 초과 직접접지 발·변전소', k: 0.64, min: 0 },
} as const;
export type WithstandRow = keyof typeof WITHSTAND;
/** none: 비접지 등, grounded: 접지식, multi: 다중접지식, direct: 직접접지식, directStation: 직접접지식 발·변전소 */
export type NeutralGrounding = 'none' | 'grounded' | 'multi' | 'direct' | 'directStation';

/** 절연내력 시험전압 [kV] */
export function withstandTest(kv: number, g: NeutralGrounding): { row: WithstandRow; value: number; byMin: boolean } {
  const row: WithstandRow =
    kv <= 7 ? 'upTo7'
    : kv <= 25 && g === 'multi' ? 'multi'
    : kv <= 60 ? 'upTo60'
    : kv > 170 && g === 'directStation' ? 'station170'
    : g === 'direct' || g === 'directStation' ? 'over60Direct'
    : g === 'none' ? 'over60'
    : 'over60Grounded';
  const { k, min } = WITHSTAND[row];
  const raw = kv * k;
  return { row, value: Math.max(raw, min), byMin: raw < min };
}

/** 설계하중. light: 6.8 kN 이하, heavy: 6.8 kN 초과 9.8 kN 이하(철근콘크리트주) */
export type PoleLoad = 'light' | 'heavy';

/** KEC 331.7 전주 매설 깊이 [m] (연약 지반이 아닌 곳). 정해진 구간 밖이면 null */
export function poleDepth(len: number, load: PoleLoad): number | null {
  if (load === 'light') return len <= 15 ? len / 6 : len <= 16 ? 2.5 : len <= 20 ? 2.8 : null;
  if (len < 14 || len > 20) return null;
  return (len <= 15 ? len / 6 : 2.5) + 0.3;
}
