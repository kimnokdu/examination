import {Stage} from '../../../stage/Stage';
import {FigFrame} from '../../FigFrame';
import {Guide,useGuided} from '../../Guide';
import {stationViews} from './yard.math';
const scene=()=>import('./yard.scene');
const steps=[
 {title:'높이로 가른다',text:'높은 모선 세 가닥에서 아래로 내려와 각각 같은 색의 선을 따라 오른쪽 주변압기로 간다.'},
 {title:'위에서 내려다본다',text:'앞줄 인하선은 맨 왼쪽 모선에만 닿는다. 주변압기 위에서 긴 고압 부싱과 짧은 저압 부싱이 두 줄을 이룬다.'},
 {title:'개폐장치를 찾는다',text:'앞줄에서 두 기둥 위에 칼날이 놓인 단로기와 두 부싱 아래 가로로 탱크가 놓인 차단기를 견준다.'},
].map((s,step)=>({...s,p:{step},view:stationViews[step]}));
/** 모선에서 각 상을 따로 내려 개폐장치를 거쳐 변압기에 잇는다. */
export default function Yard(){
 const {p,step,guide}=useGuided(steps);
 return <FigFrame title="옥외 변전소의 한 회선">{big=><>
 <Stage scene={scene} params={p} view={step.view} big={big} aspect={.83} label="세 모선에서 단로기와 탱크형 차단기를 지나 주변압기로 들어가는 세 상"/>
 <div className="fig-body">
 <p className="legend-row">{['a','b','c'].map(s=><span key={s}><i style={{background:'var(--ph-'+s+')'}}/>{s}상</span>)}</p>
 <Guide {...guide}/>
 <p className="fig-note">접속과 높이 차를 보이려고 간격과 굵기를 바꿨다. 부싱 속 도체와 구동부, 계기용변성기, 피뢰기, 접지선, 중성선과 저압 개폐장치는 뺐다.</p>
 </div></>}</FigFrame>;
}
