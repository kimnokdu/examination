/** 2차 제어가 지령을 고치기 시작하는 때(상대 시간) */
export const START=5;
/** 1차 제어만으로 멈추는 자리의 주파수 하락 [Hz] */
const DROOP=.25;
/**
 * 1차 제어만 있을 때의 주파수 하락 d.
 * 회전부 d' = p − g, 늦게 따라오는 조속기 g' = 2(2d − g), 부하 증가 p = 0.5 를 푼 값이다.
 * 처음에는 관성만으로 버티고, 출력 g 가 p 를 따라잡는 때에 가장 낮다.
 */
function dip(t:number){
  const w=Math.sqrt(3);
  return DROOP*(1-Math.exp(-t)*(Math.cos(w*t)-Math.sin(w*t)/w));
}
/** 가장 낮은 때. 두 곡선이 같다 */
export const NADIR=2*Math.PI/(3*Math.sqrt(3));
export function frequency(t:number,secondary:boolean){
  const u=Math.max(0,t-START)/1.5;
  return 60-dip(t)*(secondary?(1+u)*Math.exp(-u):1);
}
// 두 경로의 리액턴스 비 1:2, 총 90 MW
export function routes(closed:boolean){
  return closed?[60,30]:[90,0];
}
export function marginal(p:number){
  return [20+p,42+2*(100-p)];
}
/** 증분연료비를 출력으로 적분한 두 기기의 시간당 연료비 합 [원/h] */
export function fuel(p:number){
  const q=100-p;
  return 20*p+p*p/2+42*q+q*q;
}
