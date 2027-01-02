import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Contact } from './parts/contact';
import { interlock, type Verdict } from './relay.math';

const TONE: Record<Verdict, string> = { '요구 없음': 'var(--muted)', '인터록에 막힘': 'var(--bad)', 허가: 'var(--ok)' };

/** 고르지 않아 길이 없는 것과, 골랐는데 상대의 b접점이 열려 막힌 것은 다르다. */
export default function RelayLock() {
  const [request,setRequest] = useState(0);
  const [active,setActive] = useState(0);
  const rows = interlock(request,active);
  return <FigFrame title="전환접점과 상대의 b접점" >
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label="전환접점으로 고른 쪽의 코일 앞에 상대의 b접점이 직렬로 놓인 회로" fontSize={14} fill="var(--text)">
        <path d="M12 24 V230 M346 24 V230" stroke="var(--text)" strokeWidth={2}/>
        <path d={`M12 122 H46 L98 ${request?182:62}`} stroke="var(--accent)" strokeWidth={3} fill="none"/>
        <circle cx={46} cy={122} r={4} fill="var(--accent)"/>
        <text x={20} y={152} fill="var(--accent)">선택 c</text>
        {rows.map(({name,other,closed,attached,verdict},i)=>{
          const y=62+120*i;
          const live=verdict==='허가'?'var(--flow)':'var(--text)';
          return <g key={name}>
            <circle cx={102} cy={y} r={4} fill="var(--accent)"/>
            <text x={98} y={y+22}>{i?'a':'b'}</text>
            <path d={`M102 ${y} H152 M188 ${y} H250 M306 ${y} H346`} stroke={live} strokeWidth={verdict==='허가'?3.4:2}/>
            <Contact x={170} y={y} kind="b" moved={!closed} color={verdict==='인터록에 막힘'?'var(--bad)':live}/>
            <text x={170} y={y+42} textAnchor="middle">{other}의 b</text>
            <circle cx={278} cy={y} r={28} stroke="var(--ph-a)" strokeWidth={attached?4:2} fill="var(--ph-a)" fillOpacity={attached?.35:0}/>
            <text x={278} y={y+5} textAnchor="middle">{name}</text>
            <text x={278} y={y-34} textAnchor="middle" fill={attached?'var(--ph-a)':'var(--muted)'}>{attached?'붙음':'떨어짐'}</text>
            <text x={278} y={y+48} textAnchor="middle" fill={TONE[verdict]}>{verdict}</text>
          </g>;
        })}
      </svg>
      <Slider label="선택 c로 요구" min={0} max={1} step={1} value={request} onChange={setRequest} format={v=>v?'MCR':'MCF'}/>
      <Slider label="현재 붙은 접촉기" min={0} max={2} step={1} value={active} onChange={setActive} format={v=>['없음','MCF','MCR'][v]}/>
      <p className="fig-note">{rows[request].verdict==='허가'
        ? `${rows[request].name}의 길이 끝까지 이어진다. 다른 쪽은 고르지 않았을 뿐 막힌 것이 아니다.`
        : `${rows[request].name} 쪽을 골랐지만 아직 붙어 있는 ${rows[request].other}의 b접점이 열려 있다.`} 칠한 원이 지금 붙은 접촉기다.</p>
    </div>}
  </FigFrame>;
}
