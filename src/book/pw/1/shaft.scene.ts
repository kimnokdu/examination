import { THREE, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { angle, bladeRows } from './shaft.math';

export default function shaft({mat, P}: Kit): Scene3D<{poles: number}> {
  const object = new THREE.Group();
  const rotor = new THREE.Group();
  object.add(rotor);
  function drum(x: number, r: number, length: number, color: string) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,48),mat(color));
    mesh.rotation.z = Math.PI / 2;
    mesh.position.x = x;
    rotor.add(mesh);
  }
  drum(0,0.12,5,P.steel);
  for (const {x, radius, angles} of bladeRows) {
    drum(x,0.26,0.24,P.iron);
    for (const a of angles) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16,radius-0.25,0.045),mat(P.c));
      blade.rotation.order = 'XYZ';
      blade.rotation.set(a,0.48,0);
      const d = (radius+0.25)/2;
      blade.position.set(x,d*Math.cos(a),d*Math.sin(a));
      rotor.add(blade);
    }
  }
  drum(1.24,0.54,2,P.steel);
  const bands = [2,4].map(n => {
    const group = new THREE.Group();
    rotor.add(group);
    for(let j=0;j<n;j++){
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.545,0.545,1.96,36,1,true,
        j*2*Math.PI/n,2*Math.PI/n), mat(j%2 ? P.south : P.north));
      patch.rotation.z = Math.PI/2;
      patch.position.x=1.24;
      group.add(patch);
    }
    return group;
  });
  for(const [r,color] of [[0.78,P.iron],[0.63,P.copper]] as const){
    const section = new THREE.Mesh(new THREE.CylinderGeometry(r,r,1.75,48,1,true,Math.PI/2,Math.PI),
      mat(color,{side:THREE.DoubleSide}));
    section.rotation.z = Math.PI/2;
    section.position.x=1.24;
    object.add(section);
  }
  return {object,view:{az:22,el:18,dist:9},
    update(t,{poles}){
      rotor.rotation.x=angle(t,poles);
      bands.forEach((b,i)=>{b.visible=poles===2*(i+1);});
    },
    labels:[
      {text:'동익',at:[-0.57,1.33,0],color:'--ph-c'},
      {text:'공통축',facing:[0,0,1],at:[-0.1,0,0.12],off:[0,30]},
      {text:'고정자',at:[1.24,1.1,-0.3]},
      {text:'회전자',facing:[0,0,1],at:[1.24,-0.95,0]},
    ]};
}
