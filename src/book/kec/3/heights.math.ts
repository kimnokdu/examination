/** 3-3: 가공전선의 높이(KEC 222.7, 332.5, 333.7)와 10 kV 단수, 건조물과의 간격(332.11, 333.23) */

/** 기준 전압을 넘는 10 kV 또는 그 단수. 조금이라도 넘으면 한 단으로 센다 */
export const steps = (kv: number, from: number) => (kv <= from ? 0 : Math.ceil((kv - from) / 10 - 1e-9));

const round = (v: number) => Math.round(v * 1000) / 1000;

export type Volt = 'high' | 'kv22' | 'kv154' | 'kv345';
export const KV: Record<Volt, number> = { high: 6.6, kv22: 22.9, kv154: 154, kv345: 345 }; // 고압의 대표값
export type Place = 'road' | 'rail' | 'bridge' | 'field' | 'hill';

/** 고압·특고압 가공전선의 최소 높이 [m]. 철도는 레일면, 횡단보도교는 노면, 나머지는 지표에서 잰다 */
export function height(kv: number, place: Place): number {
  if (kv <= 7) return { road: 6, rail: 6.5, bridge: 3.5, field: 5, hill: 5 }[place];
  // 횡단보도교의 값은 특고압 절연전선 또는 케이블(35 kV 이하), 케이블(35 kV 초과 160 kV 이하)일 때
  if (kv <= 35) return { road: 6, rail: 6.5, bridge: 4, field: 5, hill: 5 }[place];
  if (kv <= 160) return { road: 6, rail: 6.5, bridge: 5, field: 6, hill: 5 }[place];
  const base = place === 'rail' ? 6.5 : place === 'hill' ? 5 : 6;
  return round(base + steps(kv, 160) * 0.12);
}

export type Rule = 'height' | 'town' | 'line' | 'building';
/** 10 kV 단수마다 더하는 규정 넷: 기준 전압, 바탕값, 한 단의 값 */
export const RULES: Record<Rule, { from: number; base: number; add: number; name: string; clause: string }> = {
  height: { from: 160, base: 6, add: 0.12, name: '지표상 높이', clause: '333.7' },
  town: { from: 35, base: 10, add: 0.12, name: '시가지 높이', clause: '333.1' },
  line: { from: 60, base: 2, add: 0.12, name: '약전류·식물 간격', clause: '333.26, 333.30' },
  building: { from: 35, base: 3, add: 0.15, name: '건조물 간격(나전선)', clause: '333.23' },
};
export const stepped = (rule: Rule, kv: number) => round(RULES[rule].base + steps(kv, RULES[rule].from) * RULES[rule].add);

export type Cls = 'low' | 'high' | 'kv22';
export type Wire = 'ins' | 'cable';
/** 건조물의 상부 조영재에서 위쪽, 옆·아래쪽으로 떼는 간격 [m] (접촉 우려 없게 한 완화는 따로) */
export function building(v: Cls, w: Wire): { up: number; side: number } {
  if (v === 'kv22') return w === 'ins' ? { up: 2.5, side: 1.5 } : { up: 1.2, side: 0.5 };
  return w === 'ins' ? { up: 2, side: 1.2 } : { up: 1, side: 0.4 };
}

/** 모서리에서 위쪽 간격 up 을 반지름으로 한 원호가 옆쪽 간격 side 의 연직선과 만나는 높이(KEC 332.11의 4 나). up > side */
export const cornerRise = (up: number, side: number) => Math.sqrt(up * up - side * side);
