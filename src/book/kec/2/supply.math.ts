/** 저압 교류 배전방식. 전압은 흔히 쓰는 보기 값이다 */
export const SCHEMES = ['1p2w', '1p3w', '3p3w', '3p4w'] as const;
export type Scheme = (typeof SCHEMES)[number];
export type Name = 'L1' | 'L2' | 'L3' | 'N';

type Phasor = readonly [number, number];
const polar = (r: number, deg: number): Phasor => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
export const between = (a: Phasor, b: Phasor) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** 선마다의 전위(N 이 있으면 N 이 0) */
export const WIRES: Record<Scheme, readonly { name: Name; v: Phasor }[]> = {
  '1p2w': [{ name: 'L1', v: polar(220, 0) }, { name: 'N', v: [0, 0] }],
  '1p3w': [{ name: 'L1', v: polar(110, 0) }, { name: 'N', v: [0, 0] }, { name: 'L2', v: polar(110, 180) }],
  '3p3w': [{ name: 'L1', v: polar(380 / Math.sqrt(3), 0) }, { name: 'L2', v: polar(380 / Math.sqrt(3), -120) }, { name: 'L3', v: polar(380 / Math.sqrt(3), 120) }],
  '3p4w': [{ name: 'L1', v: polar(220, 0) }, { name: 'L2', v: polar(220, -120) }, { name: 'L3', v: polar(220, 120) }, { name: 'N', v: [0, 0] }],
};

/** 그 방식에서 얻는 전압[V]을 선 둘씩 묶어 크기별로 모은다 */
export function voltages(s: Scheme): { volt: number; pairs: string[] }[] {
  const out: { volt: number; pairs: string[] }[] = [];
  const w = WIRES[s];
  w.forEach((a, i) => w.slice(i + 1).forEach((b) => {
    // 220√3 = 381 V 는 흔히 부르는 380 V 로 적는다
    const volt = Math.round(between(a.v, b.v) / 10) * 10;
    let row = out.find((x) => x.volt === volt);
    if (!row) out.push((row = { volt, pairs: [] }));
    row.pairs.push(`${a.name}–${b.name}`);
  }));
  return out.sort((a, b) => a.volt - b.volt);
}
