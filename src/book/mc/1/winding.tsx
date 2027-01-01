import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { winding } from './winding.math';

const scene = () => import('./winding.scene');
const view = { az:-32, el:24, dist:10.5 };

/** 코일을 하나씩 더해 다음 정류자편까지 건너가는 거리를 본다. */
export default function Winding() {
  const [wave,setWave]=useState(false);
  const [n,setN]=useState(2);
  const params=useMemo(()=>({wave,n}),[wave,n]);
  const {count,order}=winding(wave);
  return <FigFrame title="4극 전기자의 정류자편 따라가기">{big=><>
    <Stage scene={scene} params={params} view={view} big={big} aspect={.8} label="홈이 난 전기자 철심과 그 둘레의 네 자극. 앞쪽 정류자편에서 철심 뒤를 돌아 다음 편에 닿는 코일" />
    <div className="fig-body">
      <Seg label="권선법" options={[{value:false,label:'중권'},{value:true,label:'파권'}]} value={wave} onChange={setWave}/>
      <Seg label="코일 수" options={[1,2,3].map(value=>({value,label:value+'개'}))} value={n} onChange={setN}/>
      <p className="legend-row">{['a','b','c'].slice(0,n).map((c,i)=><span key={c} style={{color:'var(--ph-'+c+')'}}>{order[i]+1}편 → {order[i+1]+1}편</span>)}</p>
      <p className="fig-note">앞에서 보아 맨 위부터 반시계로 {count}편이다. 나머지 코일은 뺐고 번호는 맨 나중에 더한 코일에만 붙였다. 뒤로 돌려 건너가는 슬롯을 세어 보자.</p>
    </div>
  </>}</FigFrame>;
}
