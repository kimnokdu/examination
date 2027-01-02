import { expect,it } from 'vitest';
import { frequency,routes,marginal,fuel,START,NADIR } from './dispatch.math';
it('경로 합, 등증분비',()=>{
  for(const on of [false,true]) expect(routes(on).reduce((a,b)=>a+b)).toBe(90);
  expect(routes(true)[0]).toBe(2*routes(true)[1]);
  expect(marginal(74)[0]).toBeCloseTo(marginal(74)[1]);
});
it('1차 제어가 먼저 세우고 2차 제어가 뒤에 되돌린다',()=>{
  const ts=Array.from({length:1501},(_,i)=>i/100);
  for(const on of [false,true]){
    expect(frequency(0,on)).toBe(60);
    // 최저 주파수는 2차 제어가 일하기 전에 나오고 두 곡선이 같다
    const low=Math.min(...ts.map(t=>frequency(t,on)));
    expect(low).toBeCloseTo(59.675,3);
    expect(frequency(NADIR,on)).toBeCloseTo(low,5);
  }
  expect(NADIR).toBeLessThan(START);
  for(const t of ts.filter(t=>t<=START)) expect(frequency(t,true)).toBe(frequency(t,false));
  // 시작할 때 1차는 이미 멈춰 있고, 끝에서는 1차만 59.75, 2차까지면 60
  expect(frequency(START,false)).toBeCloseTo(59.75,2);
  expect(frequency(15,false)).toBeCloseTo(59.75,4);
  expect(Math.abs(60-frequency(15,true))).toBeLessThan(.003);
  expect(frequency(100,true)).toBeCloseTo(60);
});
it('1차만의 곡선은 회전부와 조속기의 식을 차례로 푼 값과 같다',()=>{
  let [d,g]=[0,0];
  const h=1e-4;
  for(let i=1;i<=100000;i++){
    [d,g]=[d+h*(.5-g),g+h*2*(2*d-g)];
    if(i%10000===0) expect(60-d).toBeCloseTo(frequency(i*h,false),3);
  }
});
it('총연료비는 증분비가 같은 74 MW에서 가장 작다',()=>{
  const all=Array.from({length:99},(_,i)=>fuel(i+1));
  expect(all.indexOf(Math.min(...all))+1).toBe(74);
  for(const p of [1,40,74,99]) expect((fuel(p+.01)-fuel(p-.01))/.02).toBeCloseTo(marginal(p)[0]-marginal(p)[1],4);
});
