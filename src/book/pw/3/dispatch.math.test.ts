import { expect,it } from 'vitest';
import { frequency,routes,marginal } from './dispatch.math';
it('초기 주파수와 정상값, 경로 합, 등증분비',()=>{
  for(const on of [false,true]){
    expect(frequency(0,on)).toBe(60);
    expect(frequency(100,on)).toBeCloseTo(on?60:59.75);
    expect(routes(on).reduce((a,b)=>a+b)).toBe(90);
  }
  expect(routes(true)[0]).toBe(2*routes(true)[1]);
  expect(marginal(74)[0]).toBeCloseTo(marginal(74)[1]);
});
