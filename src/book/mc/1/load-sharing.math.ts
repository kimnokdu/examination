/** 전류는 양의 모선으로 내보내는 쪽이 양이다. */
export function share(load: number, e1: number, e2 = 110, r1 = .1, r2 = .1) {
  const i1 = (e1 - e2 + r2 * load) / (r1 + r2);
  return { i1, i2: load - i1, v: e1 - r1 * i1 };
}

/** 전기자 전류를 주고 분기점 위쪽의 직권계자 전류를 구한다. */
export function fields(left: number, linked: boolean, total = 60, r1 = 1, r2 = 1) {
  const first = linked ? total * r2 / (r1 + r2) : left;
  return { first, second: total - first, across: left - first, right: total - left };
}
