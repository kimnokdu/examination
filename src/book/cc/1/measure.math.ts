// 계기 자체는 1 mA, 60 Ω. 전압은 mV로 센다.
export function range(m: number) {
  return { series: 60*(m-1), shunt: 60/(m-1), mv: 60*m, bypass: m-1 };
}

// 두 극한이 드러나도록 내부 저항보다 훨씬 작은 부하부터 큰 부하까지
export const LOADS = [0.25, 0.5, 1, 2, 4, 8];

// 한 개가 2 V, 1 Ω인 전지 네 개
export function pack(n: number, load: number, t: number) {
  const rows = 4/n;
  const r = n/rows;
  const e = 2*n;
  const i = e/(load+r);
  const p = i*i*load;
  return { rows, r, e, i, p, heat: p*t, loss: i*i*r*t };
}

// 검류계를 뗀 두 중점의 전위
export function balance(x: number) {
  const left = 12*6/(4+6);
  const right = 12*x/(8+x);
  return { left, right, delta: left-right };
}
