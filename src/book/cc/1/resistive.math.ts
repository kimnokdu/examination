// 두 전압원에 각각 4 Ω이 직렬로 붙는다. 두 망 모두 시계 방향.
export function branches(left: number, right: number) {
  const v = (left/4 + right/4)/(1/4 + 1/4 + 1/2);
  return { v, first: (left-v)/4, second: (v-right)/4, load: v/2 };
}

export const rn = 1/(1/4+1/4);
export const isc = 12/4+6/4;
export const voc = isc*rn;

export function output(r: number) {
  const i = voc/(rn+r);
  return { i, v: i*r, power: i*i*r };
}

export const curve = Array.from({length:161},(_,k)=>{
  const r=k/20;
  return (k?'L':'M')+(40+35*r)+' '+(177-14*output(r).power);
}).join('');

// 두 독립된 예. 전압원은 직렬 회로, 전류원은 병렬 회로에 걸린다.
export function boundary() {
  const i = 6/(2+4);
  return { c: 2*i, d: -4*i, first: 3*4/(2+4), second: -3*2/(2+4) };
}
