import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { motion } from './state.math';

/** 빈 원에서 출발한 점이 원점으로 감긴다. 처음 속도를 바꾸면 같은 위치에서도 다른 길을 간다. */
export default function StateOrbit() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const t = useTime(clock) % 8;
  const [v,setV] = useState(0);
  const point = (s:number) => {
    const [x,u] = motion(s,v);
    return [180+67*x,120-67*u];
  };
  const [x,y] = point(t);
  return <FigFrame title="위치와 속도가 그리는 길" host={host}>
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="위치와 속도가 그리는 길" fontSize={14} fill="var(--text)">
        <path d="M45 120 H312 M180 18 V224" stroke="var(--muted)" />
        <text x={290} y={142}>위치</text><text x={192} y={20}>속도</text>
        <path d="M247 20 V217 M65 53 H280" opacity={.35} strokeDasharray="3 4" stroke="var(--text)" />
        <text x={243} y={234}>1</text><text x={49} y={57}>1</text>
        <path d={'M'+Array.from({length:321},(_,i)=>point(t*i/320).join(' ')).join(' L')} stroke="var(--accent)" strokeWidth={2} fill="none"/>
        <circle cx={247} cy={120-67*v} r={6} stroke="var(--ph-a)" fill="none" strokeWidth={2}/>
        <circle cx={x} cy={y} r={5} fill="var(--accent)"/>
      </svg>
      <TimeBar clock={clock} format={q => (8*q).toFixed(2) + " s"} />
      <Slider label="처음 속도" min={-1} max={1} step={.25} value={v} onChange={setV}/>
      <p className="fig-note">빈 원에서 출발한 점이 원점으로 감긴다. 처음 속도를 바꾸면 같은 위치에서도 다른 길을 간다.</p>
    </div>}
  </FigFrame>;
}
