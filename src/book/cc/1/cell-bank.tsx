import { useRef, useState } from 'react';
import { useClock, useTime } from '../../../motion/useClock';
import { TimeBar } from '../../../motion/TimeBar';
import { Slider } from '../../../visuals/common/Slider';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { LOADS, pack } from './measure.math';

const a = 'var(--ph-a)';
const b = 'var(--ph-b)';
const SCALE = 2.6;
/** 작은 열도 0으로 보이지 않게 자릿수를 늘린다 */
const joule = (v: number) => v.toFixed(v > 0 && v < 1 ? 3 : 1) + ' J';

/** 같은 전지라도 부하에 따라 유리한 접속이 달라진다. */
export default function CellBank() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const t = useTime(clock);
  const [n,setN] = useState(2);
  const [at,setAt] = useState(4);
  const load = LOADS[at];
  const s = pack(n,load,Math.round((t%6)*10)/10);
  const dy = 38*(s.rows-1)/2;
  return (
    <FigFrame title="전지 네 개와 안팎에 쌓인 열" host={host}>
      {() => (<>
        <svg className="viz-svg" viewBox="0 0 360 278" role="img" aria-label="전지 네 개와 안팎에 쌓인 열">
          <Txt x={180} y={18}>{'합성 '+s.e+' V · 내부 '+s.r+' Ω · 전류 '+Number(s.i.toFixed(3))+' A'}</Txt>
          <Wire pts={[[240,101+dy],[240,101-dy]]}/>
          <Wire pts={[[30,101+dy],[30,29],[311,29],[311,63]]}/>
          {Array.from({length:s.rows},(_,k)=>{
            const y=101-dy+38*k;
            return <g key={k}>
              {Array.from({length:n},(_,j)=><Sym key={j} kind="E" x={30+j*210/n} y={y} len={210/n} color={a}/>)}
              <Nodes at={[[30,y],[240,y]]}/>
            </g>;
          })}
          <Sym kind="R" x={311} y={63} len={76} rot={90} color={b} label={load+' Ω'} lx={297} anchor="end"/>
          <Wire pts={[[311,139],[311,183],[240,183],[240,101+dy]]}/>
          <Txt x={180} y={205} color={b}>{'부하 전력 '+Number(s.p.toFixed(2))+' W'}</Txt>
          {[s.heat,s.loss].map((v,j)=><g key={j}>
            <Txt x={36} y={232+30*j} color={j?a:b}>{j?'전지 안':'부하'}</Txt>
            <rect x={68} y={220+30*j} width={v*SCALE} height={14} fill={j?a:b}/>
            <Txt x={78+v*SCALE} anchor="start" y={232+30*j}>{joule(v)}</Txt>
          </g>)}
        </svg>
        <div className="fig-body">
          <TimeBar clock={clock} format={q => (6*q).toFixed(1)+" s"} />
          <Seg label="접속" options={[{value:4,label:'직렬'},{value:2,label:'직병렬'},{value:1,label:'병렬'}]} value={n} onChange={setN}/>
          <Slider label="부하" min={0} max={LOADS.length-1} step={1} value={at} onChange={setAt} format={k=>LOADS[k]+' Ω'}/>
          <p className="fig-note">긴 판이 +극이다. 전지 기호마다 내부 저항을 포함한다. 같은 눈금으로 6초 동안의 열을 견준다. 조건을 바꾸면 처음부터 그 조건으로 셈한다.</p>
        </div>
      </>)}
    </FigFrame>
  );
}
