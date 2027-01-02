import {it,expect} from 'vitest';
import {solar,carriers,rotation,blades} from './renew.math';
it('단락과 개방 사이에 최대 전력이 있다',()=>{
 for(const g of [0.4,0.7,1]){
  expect(solar(g,0).now.i).toBeCloseTo(5*g);
  expect(solar(g,1).now.i).toBeCloseTo(0);
  const {peak}=solar(g,0);
  expect(peak.p).toBeGreaterThan(solar(g,.5).now.p);
  expect(peak.p).toBeLessThan(5*g*24);
 }
 expect(solar(1,1).now.v).toBeCloseTo(24);
});
it('전자와 이온은 부하와 막을 따로 지난다',()=>{
 expect(carriers(3)).toEqual({ion:180,x:180,y:36});
 expect(carriers(0).x).toBe(90);
 expect(carriers(5.99).x).toBe(270);
});
it('세 날개가 균형을 이루고 한 바퀴 돈다',()=>{
 expect(blades.reduce((s,a)=>s+Math.cos(a),0)).toBeCloseTo(0);
 expect(rotation(8)).toBeCloseTo(-2*Math.PI);
});
