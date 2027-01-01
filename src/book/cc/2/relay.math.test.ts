import { expect, it } from 'vitest';
import { interlock, sequence, latch, gates, delays } from './relay.math';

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
  }
});
