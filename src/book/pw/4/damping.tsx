import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { deviation } from './swing.math';

/** 같은 복원력이라도 감쇠의 부호가 진폭의 변화를 가른다. */
export default function Damping() {
  const [d,set] = useState(0.3);
  const path = Array.from({length:401}, (_,i)=>(i?'L':'M')+(34+i*0.76)+' '+(128-30*deviation(i/100,d))).join('');
  return <FigFrame title="작은 동요가 몇 번 뒤에도 남을까">
    {()=> <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 260" role="img" aria-label="평형각에서 벗어난 각도의 시간 변화">
        <path d="M34 24 V230 M34 128 H338" stroke="var(--muted)" fill="none"/>
        <path d={path} stroke="var(--accent)" strokeWidth="2.5" fill="none"/>
        {[-1,0,1].map(v=><text key={v} x="28" y={132-30*v} textAnchor="end" fill="var(--text)" fontSize="13">{String(v).replace('-','−')}°</text>)}
        {[0,1,2,3,4].map(t=><text key={t} x={34+76*t} y="249" textAnchor="middle" fill="var(--text)" fontSize="13">{t}초</text>)}
      </svg>
      <Seg label="감쇠" value={d} onChange={set} options={[{value:0.3,label:'양의 감쇠'},{value:0,label:'감쇠 없음'},{value:-0.3,label:'음의 감쇠'}]}/>
      <p className="fig-note">평형각에서 1° 앞선 채 상대속도 0으로 놓았다. 관성으로 나눈 복원 계수는 25, 감쇠 계수는 {String(2*d).replace('-','−')}이다. 시간 단위는 초다.</p>
    </div>}
  </FigFrame>;
}
