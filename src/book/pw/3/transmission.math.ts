export function boost(k:number) {
  return [1/k,1/k**2,1/k**2];
}
export function waves(q:number) {
  return [0,1,2].map(i=>Math.cos(2*Math.PI*(q-i/3)));
}
