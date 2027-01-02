import { THREE,V,type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { box,dim,grid,struts,turned,veil } from '../../../stage/parts';
import { layout,PHASE_H,TEL_H,reach,type Mode } from './coupling.math';

/** 그림의 길이 1 은 4 m 다. x 는 선로 방향, y 는 높이, z 는 옆 방향 */
const S=1/4;
const END=2.3;
const POST=1.75;
/** 전선로와 통신선의 가운데가 회전축에 오도록 옮긴다 */
const SHIFT=-0.95;

export default function crossing(k:Kit):Scene3D<{gap:number;mode:Mode}>{
  const object=new THREE.Group();
  const world=new THREE.Group();
  world.position.set(0,-1.5,SHIFT);
  object.add(world);

  const soil=box(5,.06,5.4,k.mat(k.P.muted,{rough:1,metal:0,opacity:.28}),[0,-.04,-SHIFT],0);
  const mesh=grid(k,5,10,0);
  mesh.position.z=-SHIFT;
  world.add(soil,mesh);

  const wires=[k.P.a,k.P.b,k.P.c,k.P.accent,k.P.text].map((color,i)=>
    k.tube([V(-END,0,0),V(END,0,0)],i<3?.036:.028,k.mat(color)));
  world.add(...wires);

  // 전력선의 문형 지지물: 두 기둥과 가로대, 상마다 매단 애자
  const frame=k.mat(k.P.steel,{metal:.3});
  const top=PHASE_H*S+.34;
  for(const x of [-POST,POST]){
    const [l,r]=[-1.5*S,1.5*S];
    world.add(struts([
      [V(x,0,l-.12),V(x,top,l)],[V(x,0,r+.12),V(x,top,r)],[V(x,top,-1.05),V(x,top,1.05)],
      [V(x,1.1,l-.07),V(x,2.3,r+.03)],[V(x,1.1,r+.07),V(x,2.3,l-.03)]
    ],.04,frame));
    for(const p of layout(0).slice(0,3)){
      const shed=turned([[.02,0],[.07,.04],[.03,.08],[.07,.12],[.03,.16],[.07,.2],[.03,.24],[.02,.34]],k.mat(k.P.paint),20);
      shed.position.set(x,PHASE_H*S,p.z*S);
      world.add(shed);
    }
  }

  // 통신선 전주: 기둥 하나와 짧은 가로대. 수평 간격을 바꾸면 통째로 옮긴다
  const tel=new THREE.Group();
  world.add(tel);
  for(const x of [-POST,POST]) tel.add(struts([
    [V(x,0,0),V(x,TEL_H*S+.16,0)],[V(x,TEL_H*S-.1,-.24),V(x,TEL_H*S-.1,.24)],
    [V(x,TEL_H*S-.1,-.15),V(x,TEL_H*S,-.15)],[V(x,TEL_H*S-.1,.15),V(x,TEL_H*S,.15)]
  ],.032,frame));

  const spans=new THREE.Group(), loops=new THREE.Group();
  world.add(spans,loops);
  // 높이를 재는 치수선은 선마다 바깥쪽 끝에 세운다
  spans.add(dim(k,V(2.15,0,-3*S),V(2.15,PHASE_H*S,-3*S),k.P.muted));
  const low=dim(k,V(1,0,0),V(1,TEL_H*S,0),k.P.muted);
  spans.add(low);
  const lines=[0,1].map(i=>{
    const g=new THREE.Group();
    const color=i?k.P.text:k.P.accent;
    const arrow=k.arrow(color,.014,.11), back=k.arrow(color,.014,.11);
    g.add(arrow,back);
    spans.add(g);
    return {arrow,back,x:i?.5:-.5};
  });

  const wide=veil(k,new THREE.PlaneGeometry(2*END,TEL_H*S),k.P.accent,.3);
  const thin=veil(k,new THREE.PlaneGeometry(2*END,.3).rotateX(Math.PI/2),k.P.text,.45);
  loops.add(wide,thin);

  const spot=()=>{const o=new THREE.Object3D();world.add(o);return o;};
  const names=wires.map(spot), marks=[0,1].map(spot);
  const [wideTag,thinTag,lowTag]=[spot(),spot(),spot()];
  const far=(p:{mode:Mode})=>p.mode==='span';
  const meters=(i:0|1)=>(_:number,p:{gap:number})=>reach(p.gap)[i].toFixed(1)+' m';

  return {
    object,view:{az:38,el:22,dist:11.5},
    labels:[
      ...names.map((at,i)=>({at,text:['a상','b상','c상','통신선 1','통신선 2'][i],
        color:['--ph-a','--ph-b','--ph-c','--accent','--text'][i]})),
      {at:[0,-1.62,2.3] as [number,number,number],text:'땅',color:'--muted'},
      {at:[2.15,-1.5+PHASE_H*S*.45,-3*S+SHIFT] as [number,number,number],text:PHASE_H+' m',color:'--muted',show:far},
      {at:lowTag,text:TEL_H+' m',color:'--muted',show:far},
      ...marks.map((at,i)=>({at,text:meters(i as 0|1),color:i?'--text':'--accent',show:far})),
      {at:wideTag,text:'땅까지의 고리',color:'--accent',show:(p:{mode:Mode})=>p.mode==='loop'},
      {at:thinTag,text:'두 가닥의 고리',color:'--text',show:(p:{mode:Mode})=>p.mode==='loop'}
    ],
    update(_,p){
      const at=layout(p.gap).map(({y,z})=>V(0,y*S,z*S));
      wires.forEach((w,i)=>w.position.copy(at[i]));
      names.forEach((n,i)=>n.position.set([-2.1,0,2.1,-2.1,2.1][i],at[i].y+[.2,.2,.2,-.24,.24][i],at[i].z));
      tel.position.z=(at[3].z+at[4].z)/2;
      low.position.z=at[4].z;
      lowTag.position.set(1,TEL_H*S*.42,at[4].z);
      lines.forEach(({arrow,back,x},i)=>{
        const a=V(x,at[2].y,at[2].z), b=V(x,at[3+i].y,at[3+i].z);
        const d=b.clone().sub(a), mid=a.clone().addScaledVector(d,.5);
        arrow.set3(mid,d,d.length()/2);
        back.set3(mid,d.clone().negate(),d.length()/2);
        marks[i].position.copy(a).addScaledVector(d,i?.3:.68);
      });
      spans.visible=p.mode==='span';
      loops.visible=p.mode==='loop';
      wide.position.set(0,TEL_H*S/2,at[3].z);
      thin.position.set(0,at[3].y,(at[3].z+at[4].z)/2);
      wideTag.position.set(-.5,TEL_H*S*.45,at[3].z);
      thinTag.position.set(.2,at[3].y+.48,at[3].z);
    }
  };
}
