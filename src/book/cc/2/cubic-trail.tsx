import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { FigFrame } from '../../FigFrame';
import { Cross, pathOf, plane, PlaneAxes } from './parts/splane';
import { rays, split, sweep } from './branches.math';

const p = plane({x0:8,x1:352,y0:6,y1:280},[-9,3],[-5,5]);
const trails = [0,1,2].map(i => pathOf(p,Array.from({length:501},(_,k)=>sweep(k/500).points[i])));
const [bx,cy] = [split-2, Math.sqrt(8)];
const format = (q:number) => 'K≈'+sweep(q).gain.toFixed(2);

/** 분기한 두 가지는 점근선을 향해 벌어지며 허수축을 넘는다. */
export default function CubicTrail() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12,host);
  useTime(clock);
  const { points } = sweep(clock.phase);
  return <FigFrame title="세 근과 점근선" host={host}>{()=> <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 286" role="img" aria-label="−4, −2, 0에서 출발한 세 근과 중심 −2에서 뻗는 점근선">
      <PlaneAxes p={p} reName="σ" imName=""><text x={p.x(0)-9} y={20} textAnchor="end" fontSize={12} fill="var(--muted)">jω</text></PlaneAxes>
      {trails.map((d,i)=><path key={i} d={d} stroke="var(--accent)" strokeWidth={4} fill="none"/>)}
      {rays.map((ray,i)=><path key={i} d={pathOf(p,ray)} stroke="var(--ph-a)" strokeDasharray="5 4" strokeWidth={2}/>)}
      {[-4,-2,0].map(v=><g key={v}>
        <Cross x={p.x(v)} y={p.y(0)} r={7}/>
        <text x={p.x(v)-10} y={p.y(0)+21} fill="var(--text)" textAnchor="end" fontSize={13}>{v===0?'0':'−'+(-v)}</text>
      </g>)}
      <g stroke="var(--ph-b)" strokeWidth={3} fill="none">
        <path d={`M${p.x(bx)} ${p.y(0)-9}V${p.y(0)+9}`}/>
        {[cy,-cy].map(v=><path key={v} d={`M${p.x(0)-9} ${p.y(v)}H${p.x(0)+9}`}/>)}
      </g>
      <g fontSize={12} fill="var(--ph-b)">
        <text x={p.x(0)+10} y={p.y(0)+20}>분기점 −0.85</text>
        <text x={p.x(0)+10} y={p.y(0)+35}>K ≈ 3.08</text>
        <text x={p.x(0)+10} y={p.y(cy)+18}>j2.83</text>
        <text x={p.x(0)+10} y={p.y(cy)+33}>K = 48</text>
      </g>
      {points.map((z,i)=><circle key={i} cx={p.x(z.re)} cy={p.y(z.im)} r={5} fill="var(--ph-c)" stroke="var(--text)"/>)}
    </svg>
    <p className="legend-row"><span>× 극점</span><span style={{color:'var(--ph-c)'}}>● 현재 근</span><span style={{color:'var(--accent)'}}>실선 궤적</span><span style={{color:'var(--ph-a)'}}>점선 점근선</span></p>
    <TimeBar clock={clock} format={format} label="이득 K"/>
    <p className="fig-note">짧은 세로 금은 분기점, 가로 금은 허수축 교점이다. 분기점 부근에서 이득을 천천히 늘린다. 왼쪽 가지는 점근선과 겹친다.</p>
  </div>}</FigFrame>;
}
