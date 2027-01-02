import { it,expect } from 'vitest';
import { layout,induced,divider } from './coupling.math';
it('통신선 간격은 같고 유도전압은 전류와 길이에 비례한다',()=>{
  for(let n=1;n<=6;n++){
    const a=layout(n);
    expect(a[4].z-a[3].z).toBeCloseTo(.4);
    expect(induced(n)[2]).toBeCloseTo(24*Math.PI*n);
    expect(induced(n)[1]).toBeCloseTo(2*induced(n)[0]);
  }
});
it('두 용량에 저장된 전하량이 같다',()=>{
  for(let c=1;c<=10;c++){
    const [e,d,u]=divider(c);
    expect(d+u).toBeCloseTo(e);
    expect(c*d).toBeCloseTo(10*u);
  }
});
