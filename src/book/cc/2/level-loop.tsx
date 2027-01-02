import { useMemo, useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { actions, level, loop } from './regulator.math';

const height = makeScale({x0:35,x1:342,y0:24,y1:142},[0,loop.end],[-8,6]);
const valve = makeScale({x0:35,x1:342,y0:182,y1:254},[0,loop.end],[-10,40]);
const look = {
  P: { color:'var(--ph-c)', dash:'7 4', width:2.4 },
  PI: { color:'var(--ph-a)', dash:undefined, width:1.8 },
  PID: { color:'var(--accent)', dash:undefined, width:3.4 },
} as const;
const names = { P:'P 긴 점선', PI:'PI 가는 실선', PID:'PID 굵은 실선' } as const;

/** 비례만 쓰면 편차가 남고, 적분은 그것을 없애며, 미분은 적분이 키운 흔들림을 누른다. */
export default function LevelLoop() {
  const [TI,setTI] = useState(5);
  const runs = useMemo(()=>actions.map(a=>level(a,TI)),[TI]);
  const at = (i:number,key:'e'|'v') => (t:number) => (key==='e' ? -1 : 1)*runs[i][Math.round(t/loop.h)][key];
  const [pi,pid] = [1,2].map(i => (-Math.min(...runs[i].map(z=>z.e))).toFixed(1));
  const off = height.y(-loop.outflow/(1+loop.K));
  return <FigFrame title="물을 더 퍼낸 뒤의 수위와 밸브">{()=> <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 288" role="img" aria-label="비례동작은 수위가 목표보다 5퍼센트 낮은 곳에 머물고 적분을 더하면 목표로 돌아온다">
      <Axes s={height} xTicks={[0,30,60,90,120]} yTicks={[-5,0,5]} yLabel="수위 − 목표 (%)"/>
      <Axes s={valve} xTicks={[0,30,60,90,120]} yTicks={[0,20,40]} yLabel="밸브를 더 연 정도 (%)" xLabel="시간 (s)"/>
      <line x1={height.box.x0} x2={height.box.x1} y1={height.y(0)} y2={height.y(0)} stroke="var(--ok)" strokeWidth={2}/>
      {actions.map((a,i)=><g key={a} fill="none" stroke={look[a].color} strokeWidth={look[a].width} strokeDasharray={look[a].dash}>
        <path d={height.path(at(i,'e'),0,loop.end,240)}/>
        <path d={valve.path(at(i,'v'),0,loop.end,240)}/>
      </g>)}
      <text x={338} y={off+18} textAnchor="end" fontSize={12} fill="var(--ph-c)">P의 잔류편차 5 %</text>
      <text x={338} y={32} textAnchor="end" fontSize={12} fill="var(--ok)">가로선 목표</text>
    </svg>
    <p className="legend-row">{actions.map(a=><span key={a} style={{color:look[a].color}}>{names[a]}</span>)}</p>
    <Slider label="적분시간 T_I" min={3} max={10} step={1} value={TI} onChange={setTI} format={v=>v+' s'}/>
    <p className="fig-note">{TI===3 ? 'PI는 같은 폭으로 끝없이 흔들린다.' : `목표를 넘어선 폭은 PI ${pi} %, PID ${pid} %다.`} 0초부터 물을 전체 유량의 20 %만큼 더 퍼낸다. 비례이득 3, 미분시간 5초다.</p>
  </div>}</FigFrame>;
}
