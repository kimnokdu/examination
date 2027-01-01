import { useRef, useState } from 'react';
import { useClock, useTime } from '../../../motion/useClock';
import { TimeBar } from '../../../motion/TimeBar';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { command, errorAt, modes, type Mode } from './regulator.math';

const end = 2*Math.PI;
const input = makeScale({x0:35,x1:342,y0:24,y1:89},[0,end],[0,2]);
const output = makeScale({x0:35,x1:342,y0:145,y1:250},[0,end],[-1,4]);

/** 같은 오차라도 내려오는 동안에는 미분 출력은 음수이고 적분 출력은 계속 커진다. */
export default function PidAction() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10,host);
  useTime(clock);
  const [mode,setMode] = useState<Mode>('D');
  const t = clock.phase*end;
  return <FigFrame title="오차 한 봉우리에 대한 조작량" host={host}>{()=> <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 285" role="img" aria-label={mode+' 동작의 오차와 조작량'}>
      {[input,output].map((s,i)=>{
        const f = i ? (v:number)=>command(v,mode) : errorAt;
        const color = i ? 'var(--ph-a)' : 'var(--accent)';
        return <g key={i}>
          <Axes s={s} xTicks={[0,1,2,3,4,5,6]} yTicks={i ? [-1,0,2,4] : [0,1,2]} yLabel={i ? mode+' 조작량 u' : '오차 e'} xLabel={i ? '시간 (s)' : undefined}/>
          <path d={s.path(f)} stroke={color} fill="none" strokeWidth={2.5}/>
          <line x1={s.x(t)} x2={s.x(t)} y1={s.box.y0} y2={s.box.y1} stroke="var(--muted)" strokeDasharray="3 3"/>
          <circle cx={s.x(t)} cy={s.y(f(t))} r={4} fill={color}/>
        </g>;
      })}
    </svg>
    <Seg label="제어동작" options={modes.map(value=>({value,label:value}))} value={mode} onChange={setMode}/>
    <TimeBar clock={clock} format={q=>(q*end).toFixed(2)+' s'}/>
    <p className="fig-note">세로 눈금 1은 전체 범위의 10 %다. 비례이득은 1, 적분시간은 2초, 미분시간은 1초다. 한 번 재생할 때마다 적분을 0에서 시작한다.</p>
  </div>}</FigFrame>;
}
