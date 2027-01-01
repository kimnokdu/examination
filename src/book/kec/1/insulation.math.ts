/** KEC 132~136 절연내력 시험전압, 기술기준 제27조·제52조와 KEC 132 의 절연 기준. 전압의 단위는 V */

/** line: 전로(132), machine: 발전기·전동기 등 회전기(133), transformer: 변압기 권선(135), apparatus: 기구 등의 전로(136), cellDC·cellAC: 연료전지·태양전지 모듈(134) */
export type Target = 'line' | 'machine' | 'transformer' | 'apparatus' | 'cellDC' | 'cellAC';
/** none: 비접지식, grounded: 접지식, multi: 중성선 다중접지식, direct: 직접접지식, station: 직접접지식 발전소·변전소 등 */
export type Grounding = 'none' | 'grounded' | 'multi' | 'direct' | 'station';
export interface Test { k: number; floor: number; value: number; byFloor: boolean }

function rule(target: Target, v: number, g: Grounding): [k: number, floor: number] {
  if (target === 'cellDC') return [1.5, 500];
  if (target === 'cellAC') return [1, 500];
  if (target === 'machine') return v <= 7000 ? [1.5, 500] : [1.25, 10500];
  if (v <= 7000) {
    // 전로의 표 132-1 에는 500 V 의 최저값이 없다. 변압기는 다중접지 중성선 전로에 접속하면 0.92배다
    if (target === 'line') return [1.5, 0];
    return [target === 'transformer' && g === 'multi' ? 0.92 : 1.5, 500];
  }
  if (v <= 25000 && g === 'multi') return [0.92, 0];
  if (v <= 60000) return [1.25, 10500];
  if (g === 'none') return [1.25, 0];
  // 기구의 표 136-1 은 0.72배와 0.64배를 170 kV 초과로 적는다
  if ((g === 'direct' || g === 'station') && (target !== 'apparatus' || v > 170000)) {
    return g === 'station' && v > 170000 ? [0.64, 0] : [0.72, 0];
  }
  return [1.1, 75000];
}

export function testVoltage(target: Target, v: number, g: Grounding = 'none'): Test {
  const [k, floor] = rule(target, v, g);
  const raw = Math.round(k * v * 1000) / 1000;
  return { k, floor, value: Math.max(raw, floor), byFloor: raw < floor };
}

/** 최저 시험전압이 걸리는 최대사용전압의 위끝 [V]. 최저값이 없으면 null */
export const floorEdge = (k: number, floor: number): number | null => (floor > 0 ? floor / k : null);

/** 기술기준 제27조 ③: 저압 전선로의 누설전류 한도 [A] */
export const leakLimit = (maxCurrent: number): number => maxCurrent / 2000;
/** 누설전류를 한도 안에 두는 가장 작은 절연저항 [Ω] */
export const minResistance = (volts: number, maxCurrent: number): number => volts / leakLimit(maxCurrent);
export const leakCurrent = (volts: number, ohms: number): number => volts / ohms;
/** 1,000 kVA 처럼 주는 3상 변압기의 정격 선전류 [A] */
export const ratedCurrent = (kva: number, volts: number, phases: 1 | 3 = 1): number => (kva * 1000) / (phases === 3 ? Math.sqrt(3) * volts : volts);
