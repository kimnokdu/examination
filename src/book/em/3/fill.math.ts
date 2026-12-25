/** 평행판의 일부를 비유전율 er 의 유전체로 채우는 두 가지 방법. 전압은 같게 두고, 빈 콘덴서의 값을 1로 본다 */
export type Fill = 'series' | 'parallel';

export function fill(kind: Fill, f: number, er: number) {
  if (kind === 'parallel') {
    // 옆으로 나눔: 두 부분의 전압과 간격이 같아 전계가 같다
    return { C: 1 - f + er * f, eAir: 1, eIn: 1, dAir: 1, dIn: er };
  }
  // 판과 나란히 겹침: 전속밀도가 같고, (전계 × 두께)의 합이 전압이다
  const C = 1 / (1 - f + f / er);
  return { C, eAir: C, eIn: C / er, dAir: C, dIn: C };
}
