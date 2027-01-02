import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Contact } from './parts/contact';
import { sequence } from './relay.math';

/** 색이 짙은 접점이 닫힌 것이다. 정지 b는 눌리면 날이 아래로 떨어진다. 3초에 기동을 놓아도 보조 갈래가 있으면 코일 M이 여자를 유지한다. 접점 전환 시간은 무시했다. */
export default function RelayCycle() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const t = useTime(clock) % 8;
  const [hold,setHold] = useState(1);
  const {start,stop,coil} = sequence(t,!!hold);
  const color = (on:boolean)=>on?'var(--accent)':'var(--muted)';
  const contact = (x:number,y:number,kind:'a'|'b',moved:boolean,push:boolean,label:string)=>(
    <g>
      <text x={x} y={y+(push?-41:-28)} textAnchor="middle" fill={color((kind==='a')===moved)}>{label}</text>
      <Contact x={x} y={y} kind={kind} moved={moved} mover={push?'push':'relay'} color={color((kind==='a')===moved)}/>
    </g>);
  return <FigFrame title="기동을 놓은 뒤의 릴레이" host={host}>
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="기동을 놓은 뒤의 릴레이" fontSize={14} fill="var(--text)">
        <path d="M20 40 V202 M340 40 V202 M20 89 H53 M91 89 H154 M192 89 H261 M309 89 H340" stroke="var(--text)" strokeWidth={2}/>
        {contact(72,89,'b',stop,true,'정지 b')}
        {contact(173,89,'a',start,true,'기동 a')}
        {!!hold && <g>
          <path d="M117 89 V181 H154 M192 181 H229 V89" stroke="var(--text)" fill="none" strokeWidth={2}/>
          {contact(173,181,'a',coil,false,'M 보조 a')}
        </g>}
        <circle cx={285} cy={89} r={24} stroke="var(--ph-a)" strokeWidth={2} fill="var(--ph-a)" fillOpacity={coil ? .35 : 0}/>
        <text x={285} y={94} textAnchor="middle">M</text>
        <text x={285} y={143} textAnchor="middle" fill="var(--ph-a)">{coil?'여자':'소자'}</text>
        <text x={180} y={227} textAnchor="middle">{start?'기동 누름':stop?'정지 누름':'두 버튼 놓음'}</text>
      </svg>
      <TimeBar clock={clock} format={q => (q*8).toFixed(2)+' s'} />
      <Slider label="보조 갈래" min={0} max={1} step={1} value={hold} onChange={setHold} format={v=>v?'있음':'없음'}/>
      <p className="fig-note">색이 짙은 접점이 닫힌 것이다. 정지 b는 눌리면 날이 아래로 떨어진다. 3초에 기동을 놓아도 보조 갈래가 있으면 코일 M이 여자를 유지한다. 접점 전환 시간은 무시했다.</p>
    </div>}
  </FigFrame>;
}
