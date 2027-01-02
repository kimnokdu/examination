import { useState } from 'react';
import { Compare } from './parts/Compare';
import { induced } from './coupling.math';

/** 평행 길이가 두 배면 각 지락전류에서 유도전압이 두 배다. */
export default function ParallelEmf(){
  const [n,set]=useState(3);
  return <Compare title="대지 귀로 전류별 유도전압" label="평행 길이 (km)" value={n} max={5} set={set}
    rows={induced(n).map((v,i)=>[[100,200,400][i]+' A',v/induced(5)[2],v.toFixed(1)+' V'])}
    note="60 Hz, 상마다 같은 상호 인덕턴스 0.5 mH/km를 가정했다. 막대는 통신선 한 가닥과 대지가 만드는 회로의 값이다."/>;
}
