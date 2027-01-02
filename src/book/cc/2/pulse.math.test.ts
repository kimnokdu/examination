import { it, expect } from 'vitest';
import { around, ghost, samples, mode, pole } from './pulse.math';

it('경계에서는 모두 영, 초당 세 번이면 음의 1 Hz와 같다',()=>{
  for(const p of samples(4)) expect(p.value).toBeCloseTo(0);
  for(const p of samples(3)) expect(p.value).toBeCloseTo(-Math.sin(2*Math.PI*p.time));
  for(const phase of [0,Math.PI/2]) for(const p of samples(3,phase)) expect(p.value).toBeCloseTo(ghost(p.time,phase));
  // 봉우리에서 시작하면 같은 4 Hz 로도 ±1 을 읽는다
  expect(samples(4,Math.PI/2).map(p=>Math.round(p.value*1e9)/1e9)).toEqual([1,-1,1,-1,1]);
});
it('극의 거리와 여섯 표본 뒤 진폭',()=>{
  for(const r of [.5,1,1.1]){
    expect(Math.hypot(...pole(r))).toBeCloseTo(r);
    expect(mode(r,6)).toBeCloseTo(r**6);
  }
});
/** 수열의 z변환을 급수로 더한다 */
const sum=(f:(k:number)=>number,z:number)=>Array.from({length:200},(_,k)=>f(k)*z**-k).reduce((a,b)=>a+b,0);
it('변환표와 급수',()=>{
  for(const z of [1.5,3]) for(const T of [.5,1]) for(const a of [.3,2]){
    expect(sum(()=>1,z)).toBeCloseTo(z/(z-1));
    expect(sum(k=>k*T,z)).toBeCloseTo(T*z/(z-1)**2);
    expect(sum(k=>Math.exp(-a*k*T),z)).toBeCloseTo(z/(z-Math.exp(-a*T)));
  }
});
it('GH(z)와 G(z)H(z)는 다르다',()=>{
  const [a,b,z]=[Math.exp(-1),Math.exp(-2),3];
  const [one,two]=[false,true].map(mid=>{const s=around(mid,60); return sum(k=>s[k]??0,z);});
  expect(one).toBeCloseTo((a-b)*z/((z-a)*(z-b)),9);
  expect(two).toBeCloseTo(z/(z-a)*z/(z-b),9);
  expect(one).toBeCloseTo(.0925,4);
  expect(two).toBeCloseTo(1.1936,4);
});
it('오차에만 표본기가 있는 고리는 G/(1+GH)를 따른다',()=>{
  // 연속 상태를 표본 사이에서 정확히 옮긴다: 펄스는 G 의 출력 x 를 e 만큼 띄우고, H 의 출력 y 는 x 를 받아 움직인다
  const [a,b]=[Math.exp(-1),Math.exp(-2)];
  for(const mid of [false,true]){
    let [x,y]=[0,0]; const c:number[]=[];
    for(let k=0;k<80;k++){
      // 두 표본기가 함께 닫힐 때는 e + (y + x + e) = r 를 푼다
      const r=k===0?1:0;
      const e=mid ? (r-y-x)/2 : r-y;
      x+=e; if(mid) y+=x;
      c.push(x);
      [x,y]=[a*x, b*y+(mid?0:(a-b)*x)];
    }
    const z=3, G=z/(z-a), loop=mid ? G*z/(z-b) : (a-b)*z/((z-a)*(z-b));
    expect(sum(k=>c[k]??0,z)).toBeCloseTo(G/(1+loop),9);
  }
});
it('홀드가 있으면 분자가 1-q 다',()=>{
  const [q,z]=[Math.exp(-.7),2];
  expect((1-1/z)*sum(k=>1-q**k,z)).toBeCloseTo((1-q)/(z-q));
});
it('역변환 예제는 점화식과 같다',()=>{
  const f=[0,.5]; for(let k=2;k<6;k++) f.push(1.5*f[k-1]-.5*f[k-2]);
  f.forEach((v,k)=>expect(v).toBeCloseTo(1-.5**k));
});
