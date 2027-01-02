// 고정한 상 순서대로 각 모선에서 한 가닥씩 내린다.
export const phases=[0,1,2].map(i=>({x:-2.35+i*.48,z:.84*(1-i)}));
export const stationViews=[
 {az:26,el:26,dist:11},
 {az:0,el:72,dist:10},
 {az:-24,el:18,dist:10},
];
