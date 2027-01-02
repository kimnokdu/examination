import {useMemo,useRef,useState} from 'react';
import {Stage} from '../../../stage/Stage';
import {TimeBar} from '../../../motion/TimeBar';
import {useClock} from '../../../motion/useClock';
import {Seg} from '../../../visuals/common/Seg';
import {FigFrame} from '../../FigFrame';
const scene=()=>import('./wind.scene');
/** 덮개를 벗기면 허브와 발전기가 한 축에 놓인다. */
export default function Wind(){
 const host=useRef<HTMLElement>(null),clock=useClock(8,host);
 const [inside,set]=useState(false),params=useMemo(()=>({inside}),[inside]);
 return <FigFrame host={host} title="수평축 직결식 풍력발전기">{big=><>
 <Stage scene={scene} params={params} clock={clock} big={big} aspect={1} label="타워 앞에서 도는 세 날개와 나셀 속 주축"/>
 <div className="fig-body">
 <Seg label="나셀" options={[{label:'겉모습',value:false},{label:'덮개 벗기기',value:true}]} value={inside} onChange={set}/>
 <TimeBar clock={clock} format={q=>Math.round(360*q)+'°'}/>
 <p className="fig-note">바람은 허브에서 나셀 쪽으로 분다. 주축을 길게, 타워를 짧게 그렸다. 날개 비틀림과 제어기, 배선, 발전기 내부는 생략했다.</p>
 </div></>}</FigFrame>;
}
