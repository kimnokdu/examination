import { expect, it } from 'vitest';
import { boundary, branches, isc, node, open, output, rn, voc } from './resistive.math';

it('망 전압식, 마디 전류식과 중첩이 같은 답을 낸다',()=>{
  const l=branches(12,0), r=branches(0,6), both=branches(12,6);
  for(const [a,b] of [[12,0],[0,6],[12,6],[0,12]]) {
    const {first,second,load}=branches(a,b);
    expect(first-second).toBe(load);
    expect(6*first-2*second).toBe(a);
    expect(6*second-2*first+b).toBe(0);
  }
  expect(l.second+r.second).toBe(both.second);
  expect(l.second).toBe(-branches(0,12).first);
  expect(both.load).toBe(output(2).i);
});
it('노턴과 테브난의 단자식 및 최대 전력',()=>{
  expect(voc).toBe(9);
  expect(output(0).i).toBe(isc);
  for(let k=0;k<=160;k++){
    const s=output(k/20);
    expect(s.i+s.v/rn).toBeCloseTo(isc);
    expect(s.power).toBeLessThanOrEqual(output(rn).power);
    expect(s.power).toBeCloseTo(s.v*s.i);
  }
});
it('원래 회로에서 단계마다 얻은 값으로 줄여도 부하는 구별하지 못한다',()=>{
  expect(open.load).toBe(0);
  expect(open.first).toBe(open.second);
  expect(open.first).toBe((12-6)/(4+4));
  expect([12-4*open.first, 6+4*open.second]).toEqual([voc,voc]);
  expect(rn).toBe(4*4/(4+4));
  expect(node(0,0,0).v).toBe(0);
  expect(voc/rn).toBe(isc);
  for(const r of [0.5,1,2,4,8,50]) {
    const s=node(12,6,1/r);
    expect(output(r).v).toBeCloseTo(s.v);
    expect(output(r).i).toBeCloseTo(s.load);
  }
});
it('노턴의 내부 전류는 개방에서 전부, 단락에서 0이다',()=>{
  expect([Infinity,0,2,4].map(r=>output(r).inner)).toEqual([4.5,0,2.25,3]);
  for(const r of [0,2,4,Infinity]) expect(output(r).inner+output(r).i).toBe(isc);
  expect(output(Infinity)).toEqual({i:0,v:voc,inner:isc,power:0});
});
it('경계식과 전원의 구속 조건을 함께 만족한다', () => {
  const { c,d,first,second }=boundary();
  expect(c-d).toBe(6);
  expect(c/2+d/4).toBe(0);
  expect(first-second).toBe(3);
  expect(2*first+4*second).toBe(0);
});
