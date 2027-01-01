import { expect, it } from 'vitest';
import { fields, share } from './load-sharing.math';

it('두 단자전압이 같고 무부하에서 전류가 서로 반대다', () => {
  for (const e of [108,110,112]) for(let i=0;i<=80;i+=10) {
    const {i1,i2,v}=share(i,e);
    expect(i1+i2).toBeCloseTo(i);
    expect(110-.1*i2).toBeCloseTo(v);
    expect(e-.1*i1).toBeCloseTo(v);
  }
  expect(share(0,112)).toEqual({i1:10,i2:-10,v:111});
  expect(share(60,112,112,.1,.2).i1).toBeCloseTo(40);
});
it('균압선 양 끝에서 들어오고 나가는 전류가 같다', () => {
  for (const linked of [true,false]) for(let i=10;i<=50;i+=5) {
    const f=fields(i,linked);
    expect(f.first+f.across).toBe(i);
    expect(f.second-f.across).toBe(f.right);
    expect(f.first).toBe(linked?30:i);
  }
  expect(fields(40,true,60,2,3).first).toBe(36);
});
