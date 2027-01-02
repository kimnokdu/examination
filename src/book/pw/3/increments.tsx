import { useState } from 'react';
import { Compare } from './parts/Compare';
import { fuel,marginal } from './dispatch.math';

/** 총출력을 고정하면 두 증분비가 같은 배분에서 비용이 가장 작다. */
export default function Increments(){
  const [p,set]=useState(70);
  const cost=Math.round(fuel(p));
  return <Compare title="발전기별 증분연료비와 총연료비" label="A 출력 (MW)" value={p} max={99} set={set}
    rows={[...marginal(p).map((v,i):[string,number,string]=>[(i?'B · '+(100-p):'A · '+p)+' MW',v/240,v+' 원/MWh']),
      ['두 기기의 연료비 합',fuel(p)/14000,cost.toLocaleString('en-US')+' 원/h']]}
    note="합계 100 MW다. 위 두 막대가 같아질 때 맨 아래 값이 가장 작은지 본다. 연료비 합에는 출력과 무관한 몫을 뺐다."/>;
}
