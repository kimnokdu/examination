import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { FigFrame } from '../../FigFrame';
import { Cross, pathOf, plane, PlaneAxes } from './parts/splane';
import { meet, zeroSweep } from './branches.math';

const p = plane({x0:8,x1:352,y0:6,y1:176},[-13,2],[-3.6,3.6]);
const circle = [0,1].map(i => pathOf(p,Array.from({length:81},(_,k)=>zeroSweep(0.25+0.4*k/80).points[i])));
const format = (q:number) => { const k = zeroSweep(q).gain; return 'K≈'+k.toFixed(k<20 ? 2 : 0); };

/** 두 가지가 만났다가 원을 돌아 다시 만나고, 하나는 영점에서 끝나고 하나는 끝없이 멀어진다. */
export default function ZeroTrail() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12,host);
  useTime(clock);
  const { points } = zeroSweep(clock.phase);
  const inside = points.filter(z => p.x(z.re) > p.x0+6);
  const y = p.y(0);
  return <FigFrame title="영점에서 끝나는 가지" host={host}>{()=> <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 182" role="img" aria-label="극점 0과 −2에서 떠난 두 근이 원을 돌아 하나는 영점 −4로, 하나는 왼쪽으로 멀어진다">
      <PlaneAxes p={p} reName="σ" imName="jω"/>
      <g stroke="var(--accent)" fill="none" strokeWidth={4}>
        {circle.map((d,i)=><path key={i} d={d}/>)}
        <path d={`M${p.x(-2)} ${y}H${p.x(0)}`}/><path d={`M${p.x0+10} ${y}H${p.x(-4)}`}/>
      </g>
      <Arrow x1={p.x0+20} x2={p.x0} y1={y} y2={y} color="var(--accent)" width={4} head={12}/>
      {[-2,0].map(v=><g key={v}>
        <Cross x={p.x(v)} y={y} r={7}/>
        <text x={p.x(v)-(v?0:12)} y={y+22} textAnchor="middle" fontSize={13} fill="var(--text)">{v?'−2':'0'}</text>
      </g>)}
      <circle cx={p.x(-4)} cy={y} r={7} fill="var(--surface)" stroke="var(--text)" strokeWidth={2.4}/>
      <text x={p.x(-4)} y={y+22} textAnchor="middle" fontSize={13} fill="var(--text)">−4</text>
      {meet.map(v=><path key={v} d={`M${p.x(v)} ${y-9}V${y+9}`} stroke="var(--ph-a)" strokeWidth={3}/>)}
      <text x={p.x(meet[0])-20} y={y-14} textAnchor="end" fontSize={12} fill="var(--ph-a)">분기점 −1.17</text>
      <text x={p.x(meet[1])-10} y={y-14} textAnchor="end" fontSize={12} fill="var(--ph-a)">합류점 −6.83</text>
      {inside.map((z,i)=><circle key={i} cx={p.x(z.re)} cy={p.y(z.im)} r={5} fill="var(--ph-c)" stroke="var(--text)"/>)}
    </svg>
    <p className="legend-row"><span>× 극점</span><span>○ 영점</span><span style={{color:'var(--ph-c)'}}>● 현재 근</span><span style={{color:'var(--accent)'}}>실선 궤적</span></p>
    <TimeBar clock={clock} format={format} label="이득 K"/>
    <p className="fig-note">{inside.length<2 ? '근 하나는 왼쪽 그림 밖으로 나갔고 하나는 영점에 다가간다.' : '근은 어느 이득에서나 두 개다.'} 끝에서는 이득을 빠르게 키운다.</p>
  </div>}</FigFrame>;
}
