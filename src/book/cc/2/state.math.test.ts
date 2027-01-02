import { expect, it } from 'vitest';
import { motion, split } from './state.math';

it('두 상태의 미분과 초기 조건', () => {
  for (const v of [-1, 0, 1]) {
    expect(motion(0,v)).toEqual([1,v]);
    for (let t=0; t<8; t+=.1) {
      const [x,u] = motion(t,v);
      const [y,w] = motion(t+.000001,v);
      expect((y-x)*1e6).toBeCloseTo(u,4);
      expect((w-u)*1e6).toBeCloseTo(-x-u/2,4);
    }
  }
});
it('평형에서 출발하면 합은 일정하다', () => {
  expect(split(2,1)[2]).toBe(1);
  expect(split(0,2)).toEqual([2,0,2]);
  expect(split(40,2)[2]).toBeCloseTo(1);
});
type M = [[number,number],[number,number]];
const A:M=[[0,1],[-6,-5]];
const mul=(a:M,b:M)=>a.map(r=>[0,1].map(j=>r[0]*b[0][j]+r[1]*b[1][j])) as M;
const phi=(t:number):M=>{const [p,q]=[Math.exp(-2*t),Math.exp(-3*t)]; return [[3*p-2*q,p-q],[-6*p+6*q,-2*p+3*q]];};
it('예제의 상태천이행렬은 행렬지수의 급수와 같다',()=>{
  const same=(a:M,b:M)=>a.flat().forEach((v,i)=>expect(v).toBeCloseTo(b.flat()[i],8));
  same(phi(0),[[1,0],[0,1]]);
  for(const t of [.2,.7,1.5]){
    let term:M=[[1,0],[0,1]], total:M=[[1,0],[0,1]];
    for(let n=1;n<60;n++){
      term=mul(term,A).map(r=>r.map(v=>v*t/n)) as M;
      total=total.map((r,i)=>r.map((v,j)=>v+term[i][j])) as M;
    }
    same(phi(t),total);
    same(mul(phi(t),phi(.3)),phi(t+.3));
  }
});
it('예제의 전달함수 C(sI-A)^-1 B',()=>{
  for(const s of [0,1,2.5]){
    const det=s*(s+5)+6;
    const inv:M=[[(s+5)/det,1/det],[-6/det,s/det]];
    expect(mul(inv,[[s,-1],[6,s+5]]).flat().map(v=>+v.toFixed(9)+0)).toEqual([1,0,0,1]);
    expect(4*inv[0][1]+inv[1][1]).toBeCloseTo((s+4)/(s*s+5*s+6));
  }
});
