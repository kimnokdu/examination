import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { range } from './measure.math';

const a = 'var(--ph-a)';
const b = 'var(--ph-b)';

/** 배율을 키우면 직렬 저항은 커지고 병렬 저항은 작아진다. */
export default function MeterRange() {

  const [m,setM] = useState(4);
  const [series,setSeries] = useState(true);
  const s = range(m);
  return (
    <FigFrame title="계기 M이 끝 눈금을 가리킬 때">
      {() => (<>
        <svg className="viz-svg" viewBox="0 0 360 197" role="img" aria-label="계기 M이 끝 눈금을 가리킬 때">
          <Txt x={180} y={20}>{series ? '전압 범위 '+s.mv+' mV' : '전류 범위 '+m+' mA'}</Txt>
          <Wire pts={[[24,80],[106,80]]}/>
          <Round x={120} y={80} mark="M" color={b} label="60 Ω · 1 mA" lx={120} ly={49} anchor="middle"/>
          <Wire pts={[[134,80],[200,80]]}/>
          <Nodes at={[[24,80],[336,80]]}/>
          {series ? <>
            <Sym kind="R" color={a} x={200} y={80} len={90} label={'배율기 '+s.series+' Ω'}/>
            <Wire pts={[[290,80],[336,80]]}/>
            <Txt x={120} y={118} color={b}>60 mV</Txt>
            <Txt x={245} y={118} color={a}>{s.series+' mV'}</Txt>
          </> : <>
            <Wire pts={[[200,80],[336,80]]}/>
            <Nodes at={[[60,80],[300,80]]}/>
            <Wire pts={[[60,80],[60,150],[135,150]]}/>
            <Sym kind="R" color={a} x={135} y={150} len={90} label={'분류기 '+s.shunt+' Ω'}/>
            <Wire pts={[[225,150],[300,150],[300,80]]}/>
            <Txt x={180} y={181} color={a}>{s.bypass+' mA'}</Txt>
          </>}
        </svg>
        <div className="fig-body">

          <Seg label="접속" options={[{value:true,label:'전압계'},{value:false,label:'전류계'}]} value={series} onChange={setSeries}/>
          <Slider label="배율 m" min={2} max={7} step={1} value={m} onChange={setM}/>
          <p className="fig-note">원은 계기 본체, 꺾인 선은 범위를 넓히는 저항이다. 양 끝 점이 측정 단자다.</p>
        </div>
      </>)}
    </FigFrame>
  );
}
