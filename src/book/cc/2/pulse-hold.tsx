import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { ghost, signal, samples } from './pulse.math';

/** 1초를 8초로 늘렸다. 점에서 읽은 높이가 다음 점 직전까지 이어진다. 3 Hz로 읽으면 느린 파와 구별할 수 없고, 4 Hz에서는 위상에 따라 모두 영이 되기도 한다. */
export default function PulseHold() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const t = useTime(clock) % 8;
  const [rate,setRate] = useState(6);
  const [top,setTop] = useState(false);
  const phase = top ? Math.PI/2 : 0;
  const dots = samples(rate,phase);
  const wave = (f:(t:number)=>number) => 'M'+Array.from({length:301},(_,i)=>[30+i,y(f(i/300)).toFixed(2)].join(' ')).join(' L');
  const x = (s:number)=>30+300*s;
  const y = (v:number)=>115-74*v;
  return <FigFrame title="2 Hz 정현파와 영차 홀드" host={host}>
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="2 Hz 정현파와 영차 홀드" fontSize={14} fill="var(--text)">
        <text x={30} y={21} fill="var(--text)">원파형</text>
        <text x={145} y={21} fill="var(--ph-a)">표본</text>
        <text x={246} y={21} fill="var(--accent)">유지값</text>
        <path d="M25 115 H335" stroke="var(--line)"/>
        {rate===3 && <path d={wave(s=>ghost(s,phase))} stroke="var(--ph-b)" fill="none" strokeWidth={2} strokeDasharray="7 5"/>}
        <path d={wave(s=>signal(s,phase))} stroke="var(--text)" fill="none" strokeWidth={2}/>
        {dots.map(({time,value},i)=>time<=t/8 && <g key={i}>
          <path d={`M${x(time)} 115 V${y(value)}`} stroke="var(--ph-a)" strokeDasharray="3 3"/>
          <path d={`M${x(time)} ${y(value)} H${x(Math.min(time+1/rate,t/8))}`} stroke="var(--accent)" strokeWidth={3}/>
          <circle cx={x(time)} cy={y(value)} r={4} fill="var(--ph-a)"/>
        </g>)}
        <path d={`M${x(t/8)} 33 V197`} stroke="var(--muted)" strokeDasharray="4 4"/>
        <text x={26} y={221}>0</text><text x={164} y={221}>0.5</text><text x={318} y={221}>1 s</text>
      </svg>
      <TimeBar clock={clock} format={q => q.toFixed(3)+' s'} />
      <Slider label="표본화 주파수" min={3} max={12} step={1} value={rate} onChange={setRate} format={v=>v+' Hz'}/>
      <Seg label="첫 표본의 자리" options={[{value:false,label:'영점에서 시작'},{value:true,label:'봉우리에서 시작'}]} value={top} onChange={setTop}/>
      <p className="fig-note">1초를 8초로 늘렸다. {rate===3 ? '점선은 반대쪽으로 도는 1 Hz 파다. 같은 점을 모두 지난다.' : rate===4 ? (top ? '봉우리와 골만 읽는다.' : '영점만 읽어 모든 점이 영이다.') : '점에서 읽은 높이가 다음 점 직전까지 이어진다.'}</p>
    </div>}
  </FigFrame>;
}
