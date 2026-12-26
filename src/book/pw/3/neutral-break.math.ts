/** 단상 3선식. 위 부하(a–n)와 아래 부하(n–b)는 전압 V 에서 p1, p2 [kW] 를 쓰는 저항이다 */
export const V = 100;
export const resistance = (kw: number) => (V * V) / (kw * 1000);

export function threeWire(p1: number, p2: number, broken: boolean, balancer: boolean) {
  const [r1, r2] = [resistance(p1), resistance(p2)];
  // 중성선이 끊어지고 밸런서가 없으면 두 저항이 200 V 에 직렬이다
  const series = broken && !balancer;
  const v1 = series ? (2 * V * r1) / (r1 + r2) : V;
  const v2 = 2 * V - v1;
  const [i1, i2] = [v1 / r1, v2 / r2];
  // 밸런서가 있으면 두 부하 전류의 차를 밸런서가 반씩 맡고, 바깥 두 선의 전류는 같아진다
  const outer = balancer ? [(i1 + i2) / 2, (i1 + i2) / 2] : [i1, i2];
  const neutral = balancer || broken ? 0 : i1 - i2;
  return { r1, r2, v1, v2, i1, i2, outer, neutral, balance: balancer ? (i1 - i2) / 2 : 0 };
}
