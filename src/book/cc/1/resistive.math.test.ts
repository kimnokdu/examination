import { expect, it } from 'vitest';
import { boundary, branches, isc, output, rn, voc } from './resistive.math';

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
it('경계식과 전원의 구속 조건을 함께 만족한다', () => {
  const { c,d,first,second }=boundary();
  expect(c-d).toBe(6);
  expect(c/2+d/4).toBe(0);
  expect(first-second).toBe(3);
  expect(2*first+4*second).toBe(0);
});
