import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { equivalent } from './charge.math';

/** 내부 저항을 직렬에서 병렬로 옮기고 전원을 바꾸어도 부하가 받는 전압과 전류는 같다. */
export default function RealSource() {
  const [load,setLoad] = useState(6);
  const {i,v,leak,drop} = equivalent(load);
  return <FigFrame title="같은 부하에서 본 두 전원">{() => <>
    <svg className="viz-svg" viewBox="0 0 360 260" role="img" aria-label="직렬 내부 저항이 있는 전압원과 병렬 내부 저항이 있는 전류원">
      {[0,1].map(k => {
        const y = 68 + k*130;
        return <g key={k} fill="var(--text)" textAnchor="middle" fontSize="14">
          <path d={`M79 ${y-20} V${y-38} H269 V${y-19} M269 ${y+19} V${y+38} H79 V${y+20}`} stroke="var(--muted)" strokeWidth="2" fill="none" />
          <circle cx="79" cy={y} r="20" stroke="var(--ph-b)" strokeWidth="2" fill="none" />
          <text x="30" y={y+5} fill="var(--ph-b)">{k ? '6 A' : '18 V'}</text>
          {k ? <>
            <path d="M79 210 V186 M73 193 L79 186 L85 193" stroke="var(--flow)" strokeWidth="2" fill="none" />
            <path d="M155 160 V236" stroke="var(--muted)" strokeWidth="2" />
            <rect x="147" y="179" width="16" height="38" fill="var(--ph-a)" />
            <text x="123" y="203" fill="var(--ph-a)">3 Ω</text>
            <text x="201" y="203" fill="var(--flow)">↓ {leak} A</text>
          </> : <>
            <text x="79" y="65" fill="var(--pole-n)">+</text>
            <text x="79" y="83" fill="var(--pole-s)">−</text>
            <rect x="136" y="22" width="38" height="16" fill="var(--ph-a)" />
            <text x="155" y="58" fill="var(--ph-a)">3 Ω · {drop} V</text>
          </>}
          <rect x="261" y={y-19} width="16" height="38" fill="var(--ph-c)" />
          <text x="236" y={y-48} fill="var(--flow)">{i} A →</text>
          <text x="314" y={y-6} fill="var(--ph-c)">부하</text>
          <text x="314" y={y+15} fill="var(--ph-c)">{v} V</text>
        </g>;
      })}
    </svg>
    <div className="fig-body">
      <Seg label="부하 저항" options={[1.5,3,6,15].map(value => ({value,label:value+' Ω'}))} value={load} onChange={setLoad} />
      <p className="fig-note">오른쪽 부하를 함께 바꾼다. 위의 3 Ω 옆은 내부에서 잃는 전압이다. 화살표는 방향만 나타낸다. 아래에서는 두 갈래 전류의 합이 6 A다.</p>
    </div>
  </>}</FigFrame>;
}
