/** KEC 143 감전보호용 등전위본딩 */

/** 고장전류가 접지저항을 지나 땅으로 갈 때 외함의 전위 [V]. 먼 대지를 0 으로 본다 */
export const caseVoltage = (amps: number, earthOhm: number): number => amps * earthOhm;
/** 외함과 금속관을 함께 만지는 손 사이의 전압 [V]. 본딩이 없으면 관은 먼 대지의 전위, 있으면(본딩도체의 전압강하를 무시) 같은 전위 */
export const touchVoltage = (amps: number, earthOhm: number, bonded: boolean): number => (bonded ? 0 : caseVoltage(amps, earthOhm));

/** KEC 143.3.1: 주접지단자에 접속하는 보호등전위본딩 도체의 최소 단면적 [mm²] (구리). pe 는 설비의 가장 큰 보호접지도체 */
export function mainBond(pe: number): { half: number; floor: number; need: number; capped: number } {
  const half = pe / 2;
  const floor = 6;
  const need = Math.max(half, floor);
  return { half, floor, need, capped: Math.min(need, 25) };
}

/** KEC 143.2.2: 보조 보호등전위본딩의 유효성 확인. R ≤ 50 V / Ia (교류), 120 V / Ia (직류) */
export const maxBondResistance = (ia: number, dc = false): number => (dc ? 120 : 50) / ia;
