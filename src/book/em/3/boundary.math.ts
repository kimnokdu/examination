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
