import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { peakTime, trv } from './interruption.math';

/** 등가 정전용량이 커지면 같은 높이에 더 늦게 닿는다. */
export default function RecoveryCircuit() {
  const [nf,set] = useState(100);
  const peak = peakTime(nf);
  const curve = Array.from({length:281},(_,i)=>(i?'L':'M')+(40+i)+' '+(234-44*trv(i/4/peak))).join('');
  return <FigFrame title="단락을 끊은 직후의 한 상">
    {()=> <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 265" role="img" aria-label="전원에서 인덕턴스를 지나 접점 앞 대지 정전용량을 충전하는 회로와 전압 파형">
        <g fill="none" strokeWidth="2.3">
          <path d="M42 51 V35 H83 M147 35 H230 M264 35 H315 V101 H42 V83" stroke="var(--text)"/>
          <circle cx="42" cy="67" r="16" stroke="var(--text)"/>
          <path d="M32 67 Q37 54 42 67 Q47 80 52 67" stroke="var(--text)"/>
          <path d="M83 35 A8 8 0 0 1 99 35 A8 8 0 0 1 115 35 A8 8 0 0 1 131 35 A8 8 0 0 1 147 35" stroke="var(--ph-a)"/>
          <path d="M183 35 V62 M168 62 H198 M168 72 H198 M183 72 V101" stroke="var(--cc)"/>
          <path d="M230 35 L260 17" stroke="var(--accent)"/>
        </g>
        {[230,264].map(v=><circle key={v} cx={v} cy="35" r="4" fill="var(--accent)"/>)}
        <circle cx="183" cy="35" r="4" fill="var(--cc)"/>
        <g fontSize="13" textAnchor="middle">
          <text x="115" y="17" fill="var(--ph-a)">1 mH</text>
          <text x="123" y="71" fill="var(--cc)">{nf} nF</text>
          <text x="247" y="60" fill="var(--accent)">차단기</text>
          <text x="290" y="86" fill="var(--text)">단락</text>
        </g>
        {[0,1,2].map(v=><g key={v}>
          <path d={'M40 '+(234-44*v)+' H320'} stroke="var(--line)"/>
          <text x="20" y={238-44*v} fontSize="13" fill="var(--text)">{v}</text>
        </g>)}
        <path d={curve} stroke="var(--accent)" strokeWidth="2.5" fill="none"/>
        <circle cx={40+4*peak} cy="146" r="4" fill="var(--accent)"/>
        {[0,35,70].map(t=><text key={t} x={40+4*t} y="256" fontSize="13" textAnchor="middle" fill="var(--text)">{t} μs</text>)}
      </svg>
      <Slider label="정전용량" min={100} max={400} step={25} value={nf} onChange={set} format={v=>v+' nF'}/>
      <p className="fig-note">첫 봉우리까지 {peak.toFixed(1)} μs다. 열린 접점 오른쪽은 단락으로 접지돼 있다. 세로는 일정하다고 본 전원 순간값에 대한 접점 전압의 비다. 저항은 뺐다.</p>
    </div>}
  </FigFrame>;
}
