import { refractedFieldRatio, refractionAngle } from '../../../visuals/math/em';

/** 1쪽(위)에서 2쪽(아래)으로 들어가는 전계. 각은 법선에서 잰 도(°). e 와 d 는 1쪽의 값을 1로 본 2쪽의 크기 */
export function across(theta1: number, eps1: number, eps2: number) {
  const e = refractedFieldRatio(theta1, eps1, eps2);
  return { theta2: refractionAngle(theta1, eps1, eps2), e, d: (e * eps2) / eps1 };
}

/**
 * 경계선(x0 을 지나는 점을 한 점으로 간격 gap) 위에서 선이 닿는 자리. lo~hi 의 것만.
 * 위쪽 선과 아래쪽 선의 간격이 다르면 한쪽에만 있는 자리가 생긴다. 거기서 선이 분극전하에서 끝나거나 시작한다
 */
export function hits(x0: number, gap: number, lo: number, hi: number): number[] {
  const out: number[] = [];
  for (let k = Math.ceil((lo - x0) / gap - 1e-9); x0 + k * gap <= hi + 1e-9; k++) out.push(x0 + k * gap);
  return out;
}

/** 옮기기 전과 뒤의 두 점 */
export type Segment = [from: [number, number, number], to: [number, number, number]];

/**
 * 그림에서 "길이가 같다"고 가르치는 화살표 두 쌍. 한 쌍의 길이는 한 값에서 나온다.
 * tangent: 고리 위아래의 접선 E(1쪽의 E1 sinθ1), normal: 통 위아래의 법선 D(D1 cosθ1). lift 는 경계에서 띄우는 높이
 */
export function components(theta1: number, e1: number, d1: number) {
  const t = e1 * Math.sin((theta1 * Math.PI) / 180);
  const n = d1 * Math.cos((theta1 * Math.PI) / 180);
  const along = (y: number, x0: number): Segment => [[x0, y, 0], [x0 + t, y, 0]];
  const through = (y0: number): Segment => [[0, y0, 0], [0, y0 - n, 0]];
  return {
    tangent: (lift: number) => [along(lift, -t), along(-lift, 0)] as const,
    normal: (lift: number) => [through(n + lift), through(-lift)] as const,
  };
}
