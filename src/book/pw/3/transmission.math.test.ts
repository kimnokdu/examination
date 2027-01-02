import { expect, it } from 'vitest';
import { boost, waves } from './transmission.math';
it('승압과 평형',()=>{
  for(let k=1;k<=4;k++){
    const [i,l,m]=boost(k);
    expect(i*k).toBe(1);
    expect(i*i).toBeCloseTo(l);
    expect(l/m).toBe(1);
    expect(waves(k/7).reduce((a,b)=>a+b)).toBeCloseTo(0);
  }
});
