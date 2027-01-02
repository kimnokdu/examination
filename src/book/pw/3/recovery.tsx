import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { FigFrame } from '../../FigFrame';
import { makeScale } from '../../../visuals/common/plot';
import { frequency,START,NADIR } from './dispatch.math';

const s=makeScale({x0:68,x1:342,y0:28,y1:172},[0,15],[59.6,60]);
function Trace({clock}:{clock:Clock}){
  useTime(clock);
  const now=15*clock.phase;
  return <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label="부하 증가 뒤 일차 제어와 이차 제어의 주파수 회복 비교">
    {[60,59.75].map(f=><g key={f}>
      <text x={58} y={s.y(f)+5} textAnchor="end" fill="var(--text)" fontSize={13}>{f}</text>
      <line x1={68} x2={342} y1={s.y(f)} y2={s.y(f)} stroke="var(--line)"/>
    </g>)}
    <line x1={s.x(START)} x2={s.x(START)} y1={20} y2={172} stroke="var(--muted)" strokeDasharray="4 4"/>
    <text x={s.x(START)+6} y={22} fontSize={13} fill="var(--muted)">2차 시작</text>
    <text x={s.x(NADIR)} textAnchor="middle" y={s.y(frequency(NADIR,false))+22} fontSize={13} fill="var(--text)">최저 {frequency(NADIR,false).toFixed(2)}</text>
    <text x={14} y={15} fontSize={12} fill="var(--text)">Hz</text>
    <text x={68} y={199} fontSize={13} fill="var(--text)">부하 증가</text>
    <text x={340} y={199} textAnchor="end" fontSize={13} fill="var(--text)">시간</text>
    {[false,true].map(on=><g key={String(on)} stroke={on?'var(--ph-b)':'var(--ph-a)'}>
      <path d={s.path(t=>frequency(t,on))} fill="none" strokeWidth={on?2:5}/>
      <circle cx={s.x(now)} cy={s.y(frequency(now,on))} r={5} fill="var(--text)"/>
    </g>)}
  </svg>;
}
/** 1차 제어가 하락을 멈춰 세우고, 거기에 남은 편차를 2차 제어가 없앤다. */
export default function Recovery(){
  const host=useRef<HTMLElement>(null);
  const clock=useClock(10,host);
  return <FigFrame title="부하가 한꺼번에 늘어난 뒤" host={host}>{()=><>
    <Trace clock={clock}/>
    <div className="fig-body">
      <p className="legend-row"><span style={{color:'var(--ph-a)'}}>1차만</span><span style={{color:'var(--ph-b)'}}>1차와 2차</span></p>
      <TimeBar clock={clock} format={q=>(15*q).toFixed(1)}/>
      <p className="fig-note">2차 시작까지 두 곡선은 겹친다. 시간은 상대값이고 조속기의 늦음 하나만 넣은 모형이다. 실제 계통의 회복 시간이나 허용 범위를 뜻하지 않는다.</p>
    </div>
  </>}</FigFrame>;
}
