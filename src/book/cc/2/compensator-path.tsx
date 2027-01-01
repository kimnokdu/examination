import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

/** 보상기가 앞에 있으면 신호를 곱하고, 돌아오는 길에 있으면 출력 일부를 뺀다. */
export default function CompensatorPath() {
  const [series,setSeries] = useState(true);
  const x = series ? 110 : 190;
  const y = series ? 50 : 135;
  return <FigFrame title="오차에서 출력까지의 연결">{()=> <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 176" role="img" aria-label={series?'보상기와 대상의 직렬 연결':'대상 출력에서 보상기를 거쳐 입력으로 돌아오는 음의 궤환'}>
      <g fontSize={14} textAnchor="middle" fill="var(--text)">
        <text textAnchor="middle" fontSize={14} x={16} y={55}>E</text><text textAnchor="middle" fontSize={14} x={344} y={55}>C</text>
        <Arrow x1={26} x2={54} y1={50} y2={50}/>
        <Arrow x1={166} x2={194} y1={50} y2={50}/>
        <Arrow x1={304} x2={332} y1={50} y2={50}/>
        <g stroke="var(--text)" fill="none" strokeWidth={2}><path d="M54 50H62"/><path d="M158 50H166"/><path d="M290 50H304"/></g>
        <rect x={194} y={30} width={96} height={40} rx={6} stroke="var(--ph-b)" fill="none" strokeWidth={2}/>
        <text textAnchor="middle" fontSize={14} x={242} y={55} fill="var(--ph-b)">대상 G</text>
        <rect x={x-48} y={y-20} width={96} height={40} rx={6} stroke="var(--ph-a)" fill="none" strokeWidth={2}/>
        <text textAnchor="middle" fontSize={14} x={x} y={y+5} fill="var(--ph-a)">보상기 B</text>
        {!series && <>
          <circle cx={76} cy={50} r={14} fill="none" stroke="var(--text)"/>
          <text textAnchor="middle" fontSize={14} x={57} y={30}>+</text><text textAnchor="middle" fontSize={14} x={95} y={80}>−</text>
          <circle cx={300} cy={50} r={3}/>
          <g stroke="var(--text)" strokeWidth={2} fill="none"><path d="M90 50H158"/><path d="M300 50V135H266"/><path d="M142 135H76V92"/></g>
          <Arrow x1={266} x2={238} y1={135} y2={135}/>
          <Arrow x1={76} x2={76} y1={92} y2={64}/>
        </>}
      </g>
    </svg>
    <Seg label="연결 위치" options={[{value:true,label:'종속보상'},{value:false,label:'국부 궤환보상'}]} value={series} onChange={setSeries}/>
    <p className="fig-note">화살표는 신호 방향만 나타낸다. {series?'오차 E가 보상기 B를 먼저 지난다.':'출력 C를 B에 통과시켜 오차 E에서 뺀다.'}</p>
  </div>}</FigFrame>;
}
