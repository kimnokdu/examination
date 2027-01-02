import { expect, it } from 'vitest';
import { interlock, sequence, latch, gates, delays, moved, solid, MOMENTS } from './relay.math';

it('정지 우선, 보조 접점 유무에 따른 유지',()=>{
  expect(latch(true,true,true)).toBe(false);
  for(const h of [true,false]){
    expect([0,1,3,5,7].map(t=>sequence(t,h).coil)).toEqual([false,true,h,false,false]);
  }
});
it('진리표 순서 00, 01, 10, 11',()=>{
  const rows = [0,1,2,3].map(i=>gates(i>>1,i%2));
  expect(rows[0].map((_,j)=>rows.map(row=>row[j][1]).join(''))).toEqual(
    ['0001','1110','0111','1000','0110','1001','1100']);
});
it('한쪽 변만 늦춘다',()=>{
  expect(delays(3)).toEqual([[1,5],[4,5],[1,8]]);
});
it('반대쪽이 붙어 있는 동안에는 전환을 막는다',()=>{
  for(const request of [0,1]) for(const active of [0,1,2]){
    const pair=interlock(request,active);
    expect(pair[request].allowed).toBe(active===0 || active===request+1);
    expect(pair[1-request].allowed).toBe(false);
    // 고르지 않은 쪽은 막혔다고 하지 않는다
    expect(pair[1-request].verdict).toBe('요구 없음');
    expect(pair[request].verdict).toBe(active===2-request ? '인터록에 막힘' : '허가');
  }
});
it('한시동작은 켤 때만, 한시복귀는 끌 때만 늦다',()=>{
  const seen=(k:'relay'|'on'|'off')=>MOMENTS.map(t=>Number(moved(t)[k])).join('');
  expect(seen('relay')).toBe('0110');
  expect(seen('on')).toBe('0010');
  expect(seen('off')).toBe('0111');
});
it('반도체 회로의 출력이 게이트와 같다',()=>{
  for(const a of [0,1]) for(const b of [0,1]){
    expect(solid('AND',a,b).out).toBe(a&b);
    expect(solid('OR',a,b).out).toBe(a|b);
    expect(solid('NOT',a,b).out).toBe(1-a);
    // 정지 우선 자기유지를 OR, NOT, AND 로 옮긴 것
    for(const m of [0,1]) expect(solid('AND',solid('NOT',b,0).out,solid('OR',a,m).out).out).toBe(Number(latch(!!a,!!b,!!m)));
  }
});
it('플립플롭의 특성식이 표의 동작과 같다',()=>{
  for(const q of [0,1]){
    const jk=(j:number,k:number)=>j&(1-q) | (1-k)&q;
    expect([jk(0,0),jk(1,0),jk(0,1),jk(1,1)]).toEqual([q,1,0,1-q]);
    const rs=(s:number,r:number)=>s | (1-r)&q;
    expect([rs(0,0),rs(1,0),rs(0,1)]).toEqual([q,1,0]);
    expect([0^q,1^q]).toEqual([q,1-q]);
  }
});
