import {expect,it} from 'vitest';
import {phases} from './yard.math';
it('각 인하는 자기 모선 하나에 닿고 이웃 상 차단기와도 떨어진다',()=>{
 for(const {x,z} of phases){
   expect(phases.filter(b=>Math.abs(x-b.x)<.09)).toHaveLength(1);
   expect(phases.filter(b=>Math.abs(z-b.z)<.38)).toHaveLength(1);
   expect(x).toBeLessThan(-1);
   expect(Math.abs(z)).toBeLessThan(1.15);
 }
});
