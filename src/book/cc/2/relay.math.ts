export function latch(start:boolean,stop:boolean,previous:boolean) {
  return !stop && (start || previous);
}

// 한 주기의 처음부터 사건을 다시 적용한다.
export function sequence(t:number,hold:boolean) {
  let coil = false;
  let start = false;
  let stop = false;
  for (const [time,s,r] of [[0,0,0],[1,1,0],[3,0,0],[5,0,1],[7,0,0]]) {
    if (time>t) break;
    start = !!s;
    stop = !!r;
    coil = latch(start,stop,hold && coil);
  }
  return {start,stop,coil};
}

export function gates(a:number,b:number) {
  return [
    ['AND', a & b], ['NAND',1-(a & b)],
    ['OR',a | b], ['NOR',1-(a | b)],
    ['XOR',a ^ b], ['XNOR',1-(a ^ b)],
    ['NOT',1-a],
  ] as const;
}

export function delays(d:number) {
  return [[1,5],[1+d,5],[1,5+d]];
}

export type Verdict = '요구 없음' | '인터록에 막힘' | '허가';
/** request 0 은 정회전 MCF, 1 은 역회전 MCR. active 0 은 없음, 1 은 MCF, 2 는 MCR */
export function interlock(request:number,active:number) {
  return ['MCF','MCR'].map((name,i)=>{
    const closed = active!==2-i;
    const verdict:Verdict = request!==i ? '요구 없음' : closed ? '허가' : '인터록에 막힘';
    return {name,other:i?'MCF':'MCR',closed,attached:active===i+1,allowed:verdict==='허가',verdict};
  });
}

/** 입력이 1초에 켜져 5초에 꺼지고 지연이 2초일 때, 시각 t 에 접점이 평상시에서 움직여 있는가 */
export const MOMENTS = [0,1.5,4,5.5];
export function moved(t:number) {
  const [now,on,off] = delays(2).map(([a,b])=>t>=a && t<b);
  return {push:now,relay:now,on,off};
}

/** 다이오드 AND, OR 와 트랜지스터 NOT. paths 는 다이오드(NOT 은 트랜지스터)가 도통하는지 */
export type Solid = 'AND'|'OR'|'NOT';
export function solid(kind:Solid,a:number,b:number) {
  if (kind==='NOT') return {out:a?0:1,paths:[!!a]};
  const paths = [a,b].map(v=>kind==='AND' ? !v : !!v);
  const any = paths.some(Boolean);
  return {out:Number(kind==='AND' ? !any : any),paths};
}
