import { useState } from 'react';
import { Compare } from './parts/Compare';
import { marginal } from './dispatch.math';

/** 총출력을 고정하면 두 증분비가 같은 배분에서 비용이 가장 작다. */
export default function Increments(){
  const [p,set]=useState(70);
  return <Compare title="발전기별 증분연료비" label="A 출력 (MW)" value={p} max={99} set={set}
    rows={marginal(p).map((v,i)=>[(i?'B · '+(100-p):'A · '+p)+' MW',v/240,v+' 원/MWh'])}
    note="합계 100 MW다. 더 긴 막대 쪽의 출력을 조금 덜어 짧은 쪽에 넘겨 본다."/>;
}
