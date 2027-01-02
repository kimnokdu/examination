import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

const scene = () => import('./shaft.scene');
/** 축을 따라 보면 터빈의 동익과 발전기의 자극이 같은 속도로 돈다. */
export default function Shaft(){
  const host=useRef<HTMLElement>(null);
  const clock=useClock(6,host);
  const [kind,set]=useState('2');
  const params=useMemo(()=>({poles:Number(kind)}),[kind]);
  return <FigFrame host={host} title="한 축으로 이은 증기터빈과 발전기">{big=><>
    <Stage scene={scene} params={params} clock={clock} big={big} aspect={0.7} label="커지는 동익 네 줄과 원통형 회전자, 뒤쪽에 남긴 고정자"/>
    <div className="fig-body">
      <Seg label="60 Hz의 극수" value={kind} onChange={set} options={[{label:'2극',value:'2'},{label:'4극',value:'4'}]}/>
      <TimeBar clock={clock} format={q=> (6*q).toFixed(1)+'초'}/>
      <p className="legend-row"><span><i style={{background:'var(--pole-n)'}}/>N극</span><span><i style={{background:'var(--pole-s)'}}/>S극</span><span><i style={{background:'var(--m-copper)'}}/>고정자 권선</span></p>
      <p className="fig-note">회전을 180배 늦췄다. 정익과 덮개를 빼고 고정자의 앞 절반을 잘랐다. 권선은 띠로, 자극은 표면에 색으로 표시했다. 날개 수와 치수는 줄여 그렸다.</p>
    </div></>}</FigFrame>;
}
