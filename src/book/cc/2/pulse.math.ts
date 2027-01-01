export const signal = (t:number) => Math.sin(4*Math.PI*t);
export function samples(rate:number) {
  return Array.from({length:rate+1},(_,i)=>({time:i/rate,value:signal(i/rate)}));
}
export const mode = (r:number,k:number) => r**k*Math.cos(k*Math.PI/3);
export const pole = (r:number) => [r/2,r*Math.sqrt(3)/2];
