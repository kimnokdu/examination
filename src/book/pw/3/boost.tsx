import { useState } from 'react';
import { Compare } from './parts/Compare';
import { boost } from './transmission.math';

/** 같은 전력을 보낼 때 전류와 손실은 서로 다른 비로 줄어든다. */
export default function Boost(){
  const [k,set]=useState(2);
  return <Compare title="승압 전을 100 %로 본 크기" label="전압 배수" value={k} set={set} max={4}
    rows={boost(k).map((v,i)=>[['선전류','손실 · 같은 전선','전선 무게 · 같은 손실'][i],v,Number((100*v).toFixed(2))+' %'])}
    note="역률과 거리는 같다. 마지막 줄에서만 전선을 가늘게 바꾼다."/>;
}
