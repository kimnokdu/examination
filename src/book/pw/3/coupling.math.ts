/** 그림이 보일 것: 높이와 거리, 또는 통신선이 만드는 고리 */
export type Mode='span'|'loop';
/** 전력선과 통신선의 높이 [m] */
export const PHASE_H=12, TEL_H=6;
/** a·b·c상과 통신선 1·2의 높이 y 와 옆 자리 z [m]. gap 은 b상과 통신선 1의 수평 간격 [m] */
export const layout=(gap:number)=>[0,1,2,3,4].map(i=>({
  y:i<3?PHASE_H:TEL_H, z:i<3?(i-1)*3:gap+(i-3)*1.2
}));
/** c상에서 통신선 1과 2까지의 거리 [m] */
export function reach(gap:number){
  const [,,c,...pair]=layout(gap);
  return pair.map(t=>Math.hypot(t.y-c.y,t.z-c.z));
}
export function induced(length:number){
  return [100,200,400].map(i=>2*Math.PI*60*0.0005*length*i);
}
export function divider(cm:number){
  const u=12*cm/(10+cm);
  return [12,12-u,u];
}
/** 세 상의 상호 정전용량 c 와 대지 정전용량 cg(같은 단위), 선간전압 v 에서 정전유도전압의 크기 */
export function electrostatic([a,b,c]:readonly [number,number,number],cg:number,v:number){
  return Math.sqrt(a*(a-b)+b*(b-c)+c*(c-a))/(a+b+c+cg)*v/Math.sqrt(3);
}
