import { it,expect } from 'vitest';
import { layout,reach,induced,divider,electrostatic } from './coupling.math';
it('통신선 간격은 같고 유도전압은 전류와 길이에 비례한다',()=>{
  for(let n=1;n<=6;n++){
    const a=layout(n);
    expect(a[4].z-a[3].z).toBeCloseTo(1.2);
    expect(induced(n)[2]).toBeCloseTo(24*Math.PI*n);
    expect(induced(n)[1]).toBeCloseTo(2*induced(n)[0]);
  }
});
it('거리는 높이 차 6 m보다 짧아지지 않고 통신선 2가 더 멀다',()=>{
  for(let g=5;g<=10;g++){
    const [near,next]=reach(g);
    expect(near**2).toBeCloseTo(36+(g-3)**2);
    expect(near).toBeGreaterThan(6);
    expect(next).toBeGreaterThan(near);
  }
});
it('두 용량에 저장된 전하량이 같다',()=>{
  for(let c=1;c<=10;c++){
    const [e,d,u]=divider(c);
    expect(d+u).toBeCloseTo(e);
    expect(c*d).toBeCloseTo(10*u);
  }
});
it('정전유도전압은 세 상의 벡터를 더한 값과 같고 길이를 곱해도 그대로다',()=>{
  for(const c of [[3,2,2],[1,4,2],[5,3,1],[2,2,2]] as [number,number,number][]){
    const [x,y]=[Math.cos,Math.sin].map(f=>c.reduce((s,ck,i)=>s+ck*f(-2*Math.PI*i/3),0));
    const total=c[0]+c[1]+c[2]+13;
    const u=electrostatic(c,13,66000);
    expect(u).toBeCloseTo(Math.hypot(x,y)/total*66000/Math.sqrt(3),3);
    expect(electrostatic([7*c[0],7*c[1],7*c[2]],7*13,66000)).toBeCloseTo(u,3);
  }
  expect(electrostatic([2,2,2],13,66000)).toBe(0);
});
