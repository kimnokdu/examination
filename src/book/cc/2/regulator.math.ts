// 두 꺾임주파수의 기하평균은 1 rad/s. 지상은 고주파 이득을 1로 맞춘다.
export function correction(w: number, lead: boolean) {
  const a = lead ? 2 : 0.5;
  const b = 1/a;
  return {
    gain: (lead ? 1 : 4)*Math.hypot(1,a*w)/Math.hypot(1,b*w),
    phase: (Math.atan(a*w)-Math.atan(b*w))*180/Math.PI,
  };
}

export const modes = ['P','I','D'] as const;
export type Mode = typeof modes[number];
export const errorAt = (t: number) => 1-Math.cos(t);
// 비례이득 1, 적분시간 2초, 미분시간 1초
export function command(t: number, mode: Mode) {
  if (mode === 'P') return errorAt(t);
  return mode === 'I' ? (t-Math.sin(t))/2 : Math.sin(t);
}

// 닫힌 고리의 수위. 오차 e, 밸브의 추가 열림 v, 쌓인 오차 q 를 차례로 구한다.
// 수조 20 e' = −e − v + 20, 밸브 5 v' = −v + u, 단위는 %와 초
export const loop = { tank: 20, valve: 5, outflow: 20, K: 3, TD: 5, end: 120, h: 0.05 } as const;
export const actions = ['P','PI','PID'] as const;
export type Action = typeof actions[number];
export function level(action: Action, TI: number, end: number = loop.end) {
  const { tank, valve, outflow, K, h } = loop;
  const ki = action === 'P' ? 0 : 1/TI;
  const td = action === 'PID' ? loop.TD : 0;
  const rate = ([e,v,q]: number[]) => {
    const de = (outflow-e-v)/tank;
    return [de, (K*(e+ki*q+td*de)-v)/valve, e];
  };
  const move = (x: number[], k: number[], d: number) => x.map((a,i) => a+d*k[i]);
  let x = [0,0,0];
  const out = [x];
  for (let n=Math.round(end/h); n>0; n--) {
    const a = rate(x), b = rate(move(x,a,h/2)), c = rate(move(x,b,h/2)), d = rate(move(x,c,h));
    x = x.map((v,i) => v+h/6*(a[i]+2*b[i]+2*c[i]+d[i]));
    out.push(x);
  }
  return out.map(([e,v]) => ({ e, v }));
}
/** 루스표에서 나온 안정한 적분시간의 아래 한계 */
export function slowest(K: number, TD: number) {
  const { tank: a, valve: b } = loop;
  return a*b*K/((a+b+K*TD)*(1+K));
}

/** R₁ = 3R₂ 인 RC 회로의 (출력/입력). 콘덴서는 아주 낮은 주파수에서 끊기고 아주 높은 주파수에서 이어진다 */
export const RATIO = 3;
export function divider(lead: boolean, high: boolean) {
  const [r1,r2] = [RATIO,1];
  if (lead) return high ? 1 : r2/(r1+r2);
  return high ? r2/(r1+r2) : 1;
}
