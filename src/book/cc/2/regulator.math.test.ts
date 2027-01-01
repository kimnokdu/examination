import { expect, it } from 'vitest';
import { actions, command, correction, divider, errorAt, level, loop, modes, RATIO, slowest } from './regulator.math';

it('진상과 지상은 극값의 위상이 반대이고 양 끝 이득이 뒤바뀐다', () => {
  for (const lead of [true,false]) {
    expect(correction(0,lead).gain).toBe(lead ? 1 : 4);
    expect(correction(1e8,lead).gain).toBeCloseTo(lead ? 4 : 1);
    expect(correction(1,lead).gain).toBeCloseTo(2);
    expect(correction(1,lead).phase).toBeCloseTo(lead ? 36.87 : -36.87);
  }
});
it('오차의 기울기와 넓이를 비교하고 세 출력의 범위를 확인한다', () => {
  const h = 1e-5;
  for (let t=0;t<=2*Math.PI;t+=0.01) {
    expect(command(t,'D')).toBeCloseTo((errorAt(t+h)-errorAt(t-h))/(2*h));
    expect((command(t+h,'I')-command(t-h,'I'))/h).toBeCloseTo(errorAt(t));
    for (const m of modes) {
      expect(command(t,m)).toBeGreaterThanOrEqual(-1);
      expect(command(t,m)).toBeLessThan(3.2);
    }
  }
  expect(command(2*Math.PI,'P')).toBeCloseTo(0);
  expect(command(2*Math.PI,'I')).toBeCloseTo(Math.PI);
});

const last = <T,>(a: T[]) => a[a.length-1];
it('비례만으로는 20/(1+K)가 남고 적분을 더하면 편차가 없어진다', () => {
  const p = last(level('P',6,600));
  expect(p.e).toBeCloseTo(loop.outflow/(1+loop.K));
  expect(p.v).toBeCloseTo(loop.K*p.e);
  for (const a of ['PI','PID'] as const) {
    const z = last(level(a,6,600));
    expect(z.e).toBeCloseTo(0);
    // 오차가 없어도 밸브는 더 퍼내는 만큼 열려 있다
    expect(z.v).toBeCloseTo(loop.outflow);
  }
});
it('적분시간이 루스표의 한계보다 짧으면 흔들림이 커지고 길면 줄어든다', () => {
  expect(slowest(loop.K,0)).toBeCloseTo(3);
  expect(slowest(loop.K,loop.TD)).toBeCloseTo(1.875);
  const swing = (a: 'PI'|'PID', TI: number, from: number, to: number) => {
    const e = level(a,TI,to).slice(Math.round(from/loop.h)).map(z => z.e);
    return Math.max(...e)-Math.min(...e);
  };
  for (const [a,TD] of [['PI',0],['PID',loop.TD]] as const) {
    const edge = slowest(loop.K,TD);
    for (const [k,grows] of [[0.9,true],[1.1,false]] as const)
      expect(swing(a,edge*k,300,400) > swing(a,edge*k,100,200)).toBe(grows);
    expect(swing(a,edge,500,600)/swing(a,edge,100,200)).toBeCloseTo(1,1);
  }
});
it('막대의 모든 자리에서 미분이 넘침을 줄이고 적분시간이 길수록 늦게 닿고 덜 넘친다', () => {
  let before = { over: Infinity, touch: 0 };
  for (let TI=3; TI<=10; TI++) {
    const [p,pi,pid] = actions.map(a => level(a,TI));
    const over = (z: typeof p) => -Math.min(...z.map(k => k.e));
    const touch = pi.findIndex((k,i) => i>0 && k.e<0);
    expect(over(pid)).toBeLessThan(over(pi));
    expect(over(pi)).toBeLessThan(before.over);
    expect(touch).toBeGreaterThan(before.touch);
    before = { over: over(pi), touch };
    for (const z of [p,pi,pid]) for (const { e,v } of z) {
      expect(e).toBeLessThan(6); expect(e).toBeGreaterThan(-5);
      expect(v).toBeLessThan(40); expect(v).toBeGreaterThan(-10);
    }
  }
});
it('RC 회로의 양 끝 이득은 분압의 식에서 나온 값과 같다', () => {
  // 직렬 임피던스와 출력 쪽 임피던스를 바로 나누어 견준다. R₂ = 1, C₁ = 1
  const size = (lead: boolean, w: number) => {
    const inv = (a: number, b: number) => [a/(a*a+b*b), -b/(a*a+b*b)];
    const z1 = lead ? inv(1/RATIO,w) : [RATIO,0];
    const z2 = lead ? [1,0] : [1,-1/w];
    return Math.hypot(...z2)/Math.hypot(z1[0]+z2[0],z1[1]+z2[1]);
  };
  for (const lead of [true,false]) for (const high of [true,false])
    expect(size(lead,high ? 1e6 : 1e-6)).toBeCloseTo(divider(lead,high));
  // 영점과 극점으로 쓴 식과도 맞는다: 진상 T_z = R₁C₁, T_p = (R₁∥R₂)C₁, 지상 T_z = R₂C₁, T_p = (R₁+R₂)C₁
  for (const w of [0.1,0.5,1,3]) {
    const form = (k: number, z: number, p: number) => k*Math.hypot(1,w*z)/Math.hypot(1,w*p);
    expect(size(true,w)).toBeCloseTo(form(1/(RATIO+1),RATIO,RATIO/(RATIO+1)));
    expect(size(false,w)).toBeCloseTo(form(1,1,RATIO+1));
  }
});
