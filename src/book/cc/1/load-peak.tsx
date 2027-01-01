import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { curve, output, rn } from './resistive.math';

/** 단락에서 멀어질수록 전압은 커지지만 전력은 내부 저항과 같을 때부터 줄어든다. */
export default function LoadPeak(){
  const [r,setR]=useState(4);
  const s=output(r);
  const x=40+35*r;
  const y=177-14*s.power;
  return <FigFrame title="9 V 전원에서 부하가 받는 전력">
    {()=><>
      <svg className="viz-svg" viewBox="0 0 360 246" role="img" aria-label="부하 저항 2 Ω에서 정점에 닿는 전력 곡선">
        <Wire pts={[[40,25],[40,177],[328,177]]}/>
        <Txt x={40} y={16}>전력 (W)</Txt>
        {[5,10].map(v=><g key={v}>
          <Txt x={23} y={181-14*v}>{String(v)}</Txt>
          <Wire pts={[[40,177-14*v],[320,177-14*v]]} color="var(--line)"/>
        </g>)}
        {[0,2,4,6,8].map(v=><Txt key={v} x={40+35*v} y={194}>{String(v)}</Txt>)}
        <Txt x={180} y={215}>부하 저항 (Ω)</Txt>
        <path d={curve} stroke="var(--ph-b)" strokeWidth={2.5} fill="none"/>
        <Wire pts={[[x,177],[x,y]]} dash="4 3" color="var(--accent)"/>
        <circle cx={x} cy={y} r={5} fill="var(--accent)"/>
        <Txt x={180} y={238}>{'전압 '+Number(s.v.toFixed(3))+' V · 전류 '+Number(s.i.toFixed(3))+' A · 전력 '+Number(s.power.toFixed(3))+' W'}</Txt>
      </svg>
      <div className="fig-body">
        <Slider label="부하 저항 (Ω)" min={0} max={8} step={0.5} value={r} onChange={setR}/>
        <p className="fig-note">곡선은 부하 전력이다. 점은 고른 부하에서의 값이다. 내부 저항은 {rn} Ω으로 고정했다.</p>
      </div>
    </>}
  </FigFrame>;
}
