import {THREE, type Kit} from '../../../stage/kit';
import type {Scene3D} from '../../../stage/types';
import {blades,rotation} from './renew.math';

export default function wind({P,mat}:Kit):Scene3D<{inside:boolean}>{
 const object=new THREE.Group(), rotor=new THREE.Group();
 object.add(rotor);
 function cylinder(top:number,bottom:number,h:number,color:string,y:number,z:number,turn=false){
   const part=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,h,48),mat(color));
   part.position.set(0,y,z);
   if(turn) part.rotation.x=Math.PI/2;
   object.add(part);
   return part;
 }
 cylinder(.105,.2,2.95,P.steel,-.825,0);
 cylinder(.42,.42,.12,P.iron,-2.36,0);
 cylinder(.22,.22,.15,P.iron,.68,0);
 const base=new THREE.Mesh(new THREE.BoxGeometry(.94,.1,1.65),mat(P.iron));
 base.position.set(0,.78,0);object.add(base);
 const cover=new THREE.Mesh(new THREE.BoxGeometry(.96,.92,1.65),mat(P.paint));
 cover.position.set(0,1.29,0);object.add(cover);
 cylinder(.41,.41,.68,P.b,1.25,-.33,true);
 cylinder(.2,.2,.21,P.c,1.25,.51,true);
 const foot=new THREE.Mesh(new THREE.BoxGeometry(.34,.26,.21),mat(P.c));
 foot.position.set(0,.95,.51);object.add(foot);
 rotor.position.y=1.25;
 for(const part of [cylinder(.09,.09,1,P.steel,1.25,.51,true),cylinder(.15,.24,.4,P.a,1.25,1.16,true)]){
   part.position.y=0;rotor.add(part);
 }
 for(const a of blades){
   const blade=new THREE.Mesh(new THREE.CylinderGeometry(.035,.155,1.67,16),mat(P.accent));
   blade.scale.z=.35;
   const root=new THREE.Group();
   root.rotation.z=a;root.position.z=1.15;
   blade.position.y=.995;blade.rotation.y=.23;
   root.add(blade);rotor.add(root);
 }
 object.position.y=-.34;
 return {object,view:{az:43,el:11,dist:12},update(t,p){
   rotor.rotation.z=rotation(t);cover.visible=!p.inside;
 },labels:[
   {text:'타워',at:[0,-1.6,0],off:[-38,0]},
   {text:'허브',at:[0,.91,1.36],color:'--ph-a',off:[-24,24],facing:[0,0,1]},
   {text:'나셀',at:[0,1.41,-.43],off:[22,-22],show:p=>!p.inside},
   {text:'발전기',at:[0,1.32,-.33],off:[30,-26],color:'--ph-b',show:p=>p.inside},
   {text:'주축 베어링',at:[.2,.91,.51],off:[35,40],color:'--ph-c',show:p=>p.inside,facing:[1,0,0]},
 ]};
}
