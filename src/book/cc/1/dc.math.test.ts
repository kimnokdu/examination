import { expect, it } from 'vitest';
import { ohmic, branches, conductor, split, travel } from './dc.math';

it('길이와 단면적, 기준 온도와 온도계수', () => {
  for (const a of [1,2,4]) for (const l of [50,100,150,200]) {
    const cold = conductor(l,a,20);
    expect(cold.radius**2).toBeCloseTo(144*a);
    expect(cold.width / cold.base).toBeCloseTo(60*a);
    expect(conductor(l,a,70).r).toBeCloseTo(1.2*cold.r);
  }
});

it('각 저항에서 옴의 법칙과 분배의 합이 맞는다', () => {
  for (let a=1; a<12; a++) for (const parallel of [true,false]) {
    const {b,total,first,second,common} = split(a,parallel);
    expect(first+second).toBe(12);
    expect(parallel ? first*a : first/a).toBe(common);
    expect(parallel ? second*b : second/b).toBe(common);
    expect(parallel ? total < Math.min(a,b) : total > Math.max(a,b)).toBe(true);
  }
});

it('마디와 두 폐로의 보존식, 점의 이동량', () => {
  for (const b of [3,6,Infinity]) {
    const {i,drop,left,right,v} = branches(b);
    expect(i).toBeCloseTo(left+right);
    expect(drop + 6*left).toBeCloseTo(18);
    if (isFinite(b)) expect(drop+b*right).toBeCloseTo(18);
    else expect([right,v]).toEqual([0,12]);
    expect(travel(i,1)/16).toBeCloseTo(10*i);
  }
});

it('전압을 뒤집으면 전류도 뒤집히고 기울기는 같다', () => {
  for (const r of [2,4,8]) for (let v=-8; v<=8; v++) {
    const {i,g} = ohmic(r,v);
    expect(i*r).toBe(v);
    expect(i).toBe(g*v);
  }
});
