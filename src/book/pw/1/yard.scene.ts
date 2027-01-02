import {THREE,V,type Kit} from '../../../stage/kit';
import type {Scene3D} from '../../../stage/types';
import {phases,stationViews} from './yard.math';

export default function yard(k:Kit):Scene3D<{step:number}>{
 const {P}=k,object=new THREE.Group();
 function block(x:number,y:number,z:number,w:number,h:number,d:number,c:string){
   const part=k.mesh(new THREE.BoxGeometry(w,h,d),k.mat(c));
   part.position.set(x,y,z);object.add(part);
 }
 function post(x:number,z:number,y:number,end:number,c:string){
   const stem=k.mesh(new THREE.CylinderGeometry(.057,.074,end-y,16),k.mat(c));
   stem.position.set(x,(y+end)/2,z);object.add(stem);
   for(let h=y+.08;h<end-.03;h+=.095){
     const ring=k.mesh(new THREE.CylinderGeometry(.066,.104,.043,16),k.mat(c));
     ring.position.set(x,h,z);object.add(ring);
   }
 }
 block(0,-.94,0,5.45,.12,3.56,P.muted);
 block(1.65,-.45,0,1.19,.86,2.41,P.paint);
 for(let j=0;j<12;j++)block(1.15+Math.floor(j/2)*.2,-.46,1.31-(j%2)*2.62,.032,.66,.23,P.steel);
 for(const [i,{x,z}] of phases.entries()){
   const color=[P.a,P.b,P.c][i];
   const line=(points:THREE.Vector3[],r=.028)=>object.add(k.tube(points,r,k.mat(color)));
   line([V(x,1.18,-1.6),V(x,1.18,1.6)],.048);
   for(const end of [-1.47,1.47]){
     block(x,-.29,end,.115,1.18,.115,P.steel);
     post(x,end,.3,1.15,P.alu);
   }
   line([V(x,1.18,z),V(x,.58,z)]);
   line([V(x,.58,z),V(-1,.58,z)]);
   block(-.76,-.51,z,.81,.74,.14,P.steel);
   for(const dx of [-1,-.52])post(dx,z,-.14,.58,P.alu);
   block(-.76,.58,z,.57,.077,.095,P.copper);
   line([V(-.52,.58,z),V(-.04,.58,z)]);
   const tank=k.mesh(new THREE.CylinderGeometry(.175,.175,.91,24),k.mat(P.iron));
   tank.rotation.z=Math.PI/2;tank.position.set(.21,-.32,z);object.add(tank);
   for(const dx of [-.04,.46]){
     block(dx,-.67,z,.11,.42,.25,P.steel);
     post(dx,z,-.17,.58,P.accent);
   }
   line([V(.46,.58,z),V(1.34,.58,z)]);
   post(1.34,z,-.02,.58,P.alu);
   post(1.98,z,-.02,.34,P.copper);
   line([V(1.98,.34,z),V(2.63,.34,z)]);
 }
 return {object,view:stationViews[0],update(){},labels:[
  {text:'모선',at:[-1.87,1.18,-.5],off:[0,-26],show:p=>p.step!==2},
  {text:'주변압기',at:[1.65,-.4,1.2],off:[0,27],show:p=>p.step===0,facing:[0,0,1]},
  {text:'인하선',at:[-2.35,.9,.84],off:[0,34],color:'--ph-a',show:p=>p.step===1},
  {text:'고압 부싱',at:[1.34,.52,-.84],off:[-20,-28],show:p=>p.step===1},
  {text:'저압 부싱',at:[1.98,.32,.84],off:[0,32],color:'--m-copper',show:p=>p.step===1},
  {text:'단로기',at:[-.76,.58,.84],off:[-8,-32],color:'--m-copper',show:p=>p.step===2},
  {text:'차단기',at:[.21,-.32,.84],off:[0,32],show:p=>p.step===2,facing:[0,0,1]},
 ]};
}
