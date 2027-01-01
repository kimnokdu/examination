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

export function interlock(request:number,active:number) {
  return ['F','B'].map((name,i)=>({
    name,other:i?'F':'B',closed:active!==2-i,
    allowed:request===i && active!==2-i,
  }));
}
