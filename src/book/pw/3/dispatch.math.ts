// 무차원 시간. 1차만 있을 때의 정상 편차와 2차 제어로 소멸하는 편차.
export function frequency(t:number,secondary:boolean){
  return 60-.25*(1-Math.exp(-t))*(secondary?Math.exp(-t/3):1);
}
// 두 경로의 리액턴스 비 1:2, 총 90 MW
export function routes(closed:boolean){
  return closed?[60,30]:[90,0];
}
export function marginal(p:number){
  return [20+p,42+2*(100-p)];
}
