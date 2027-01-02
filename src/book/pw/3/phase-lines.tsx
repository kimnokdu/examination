import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { FigFrame } from '../../FigFrame';
import { waves } from './transmission.math';

function Lines({clock}:{clock:Clock}){
  useTime(clock);
  return <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="평형 세 상과 직류 두 극의 대지전압">
    <line x1={200} x2={200} y1={6} y2={216} stroke="var(--muted)"/>
    {[...waves(clock.phase),1,-1].map((v,i)=><g key={i} fill={'var(--'+['ph-a','ph-b','ph-c','pole-n','pole-s'][i]+')'}>
      <text x={12} y={28+i*42} fontSize={14}>{['a상','b상','c상','+극','−극'][i]}</text>
      <rect x={200+Math.min(0,v)*134} y={14+i*42} width={134*Math.abs(v)} height={16}/>
    </g>)}
  </svg>;
}
/** 교류 세 상은 번갈아 정점에 이르고 직류 두 극의 전압은 일정하다. */
export default function PhaseLines(){
  const host=useRef<HTMLElement>(null);
  const clock=useClock(8,host);
  return <FigFrame title="대지전압의 순간값" host={host}>{()=><>
    <Lines clock={clock}/>
    <div className="fig-body">
      <TimeBar clock={clock} format={q=>Math.round(q*360)+'°'}/>
      <p className="fig-note">가운데 선이 영이다. 오른쪽은 양, 왼쪽은 음이다. 최대 절댓값을 같게 두고 한 주기를 늘였다.</p>
    </div>
  </>}</FigFrame>;
}
