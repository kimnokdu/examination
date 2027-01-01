import { it, expect } from 'vitest';
import { samples, mode, pole } from './pulse.math';

it('경계에서는 모두 영, 초당 세 번이면 음의 1 Hz와 같다',()=>{
  for(const p of samples(4)) expect(p.value).toBeCloseTo(0);
  for(const p of samples(3)) expect(p.value).toBeCloseTo(-Math.sin(2*Math.PI*p.time));
});
it('극의 거리와 여섯 표본 뒤 진폭',()=>{
  for(const r of [.5,1,1.1]){
    expect(Math.hypot(...pole(r))).toBeCloseTo(r);
    expect(mode(r,6)).toBeCloseTo(r**6);
  }
});
