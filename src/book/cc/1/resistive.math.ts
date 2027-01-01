// 두 전압원에 각각 4 Ω이 직렬로 붙는다. 두 망 모두 시계 방향.
// g는 A와 B 사이 부하의 컨덕턴스(떼면 0), inject는 밖에서 A에 밀어 넣는 전류
export function node(left: number, right: number, g: number, inject = 0) {
  const v = (left/4 + right/4 + inject)/(1/4 + 1/4 + g);
  return { v, first: (left-v)/4, second: (v-right)/4, load: v*g };
}
export const branches = (left: number, right: number) => node(left, right, 1/2);

// 부하를 떼면 개방 전압, 전원을 끄고 1 A를 넣으면 그 전압이 곧 등가 저항, 두 단자를 이으면 단락 전류
export const open = node(12, 6, 0);
export const voc = open.v;
export const rn = node(0, 0, 0, 1).v;
export const isc = 12/4+6/4;

// 등가 회로의 단자값. 부하를 떼면 r = Infinity. inner는 노턴 회로의 내부 저항을 지나는 전류
export function output(r: number) {
  const i = voc/(rn+r);
  const v = voc - rn*i;
  return { i, v, inner: v/rn, power: i*v };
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
