export const signal = (t:number,phase=0) => Math.sin(4*Math.PI*t+phase);
/** 초당 세 번 읽으면 위의 파와 같은 표본을 주는 느린 파 */
export const ghost = (t:number,phase=0) => Math.sin(phase-2*Math.PI*t);
export function samples(rate:number,phase=0) {
  return Array.from({length:rate+1},(_,i)=>({time:i/rate,value:signal(i/rate,phase)}));
}
export const mode = (rho:number,k:number) => rho**k*Math.cos(k*Math.PI/3);
export const pole = (rho:number) => [rho/2,rho*Math.sqrt(3)/2];

/** G=1/(s+1), H=1/(s+2) 에 주기 1초로 펄스 하나를 보냈을 때 H 를 나온 표본. mid 는 둘 사이에도 표본기가 있는가 */
export function around(mid:boolean,n:number) {
  const g = (k:number)=>Math.exp(-k), h = (k:number)=>Math.exp(-2*k);
  return Array.from({length:n},(_,k)=>mid
    ? Array.from({length:k+1},(_,i)=>g(i)*h(k-i)).reduce((a,b)=>a+b,0)
    : g(k)-h(k));
}
