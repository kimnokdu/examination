export const layout = (gap:number) => [0,1,2,3,4].map(i=>({
  y:i<3?0.65:-0.65, z:i<3?(i-1)*0.58:gap/4+(i-3)*0.4
}));
export function induced(length:number){
  return [100,200,400].map(i=>2*Math.PI*60*0.0005*length*i);
}

export function divider(cm:number){
  const u=12*cm/(10+cm);
  return [12,12-u,u];
}
