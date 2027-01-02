export const blades = [0,1,2].map(i=>2*Math.PI*i/3);
export const rotation = (t:number)=>-2*Math.PI*t/8;

// 일정 온도, 직렬 저항과 누설을 무시한 모듈
export function solar(g:number, fraction:number){
  const dark = 5/Math.expm1(12);
  const open = 2*Math.log1p(5*g/dark);
  function sample(u:number){
    const v=open*u, i=Math.max(0,5*g-dark*Math.expm1(v/2));
    return {v,i,p:v*i,x:38+11*v, y:200-32*i};
  }
  const points=Array.from({length:201},(_,j)=>sample(j/200));
  return {points,now:sample(fraction),peak:points.reduce((a,b)=>a.p>b.p?a:b)};
}
export function carriers(t:number){
  const u=(t%6)/6, s=u*440;
  return {ion:90+180*u,x:90+Math.min(180,Math.max(0,s-130)),y:166-Math.min(s,130,440-s)};
}
