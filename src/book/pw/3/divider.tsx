import { useState } from 'react';
import { Compare } from './parts/Compare';
import { divider } from './coupling.math';

/** 상호 정전용량이 커지면 통신선의 전위가 전력선 쪽으로 올라간다. */
export default function Divider(){
  const [c,set]=useState(2);
  const values=divider(c);
  return <Compare title="절연한 통신선의 전압 분담" label="상호 정전용량 (nF)" value={c} max={10} set={set}
    rows={values.map((v,i)=>[['전력선과 땅','전력선과 통신선','통신선과 땅'][i],v/12,v.toFixed(2)+' kV'])}
    note="통신선과 땅 사이의 정전용량은 10 nF다. 아래 두 막대의 길이를 더하면 맨 위와 같다."/>;
}
