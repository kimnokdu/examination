import { THREE,V,type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { layout } from './coupling.math';

export default function crossing(k:Kit):Scene3D<{gap:number}>{
  const object=new THREE.Group();
  const wires=[k.P.a,k.P.b,k.P.c,k.P.copper,k.P.iron].map(color=>
    k.tube([V(-2,0,0),V(2,0,0)],.045,k.mat(color)));
  object.add(...wires);
  const tags=wires.map(w=>{
    const t=new THREE.Group();
    w.add(t);
    return t;
  });
  return {
    object, view:{az:26,el:32,dist:10},
    labels:tags.map((at,i)=>({at,text:['a상','b상','c상','통신선 1','통신선 2'][i],
      color:['--ph-a','--ph-b','--ph-c','--m-copper','--m-iron'][i]})),
    update(_,p){
      layout(p.gap).forEach(({y,z},i)=>{
        wires[i].position.set(0,y,z);
        tags[i].position.x=[-1.4,0,1.4,-1,1][i];
      });
    }
  };
}
