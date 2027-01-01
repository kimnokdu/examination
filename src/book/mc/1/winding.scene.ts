import { THREE, V, extrude, ringShape, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { winding } from './winding.math';

export default function coils(k: Kit): Scene3D<{wave:boolean; n:number}> {
  const object = new THREE.Group();
  const sets = [false,true].map(wave => {
    const group = new THREE.Group();
    object.add(group);
    const { count, point, coil, order } = winding(wave);
    const core = new THREE.Mesh(extrude(ringShape(.55,1.24),1.88), k.mat(k.P.steel));
    group.add(core);
    const copper = k.mat(k.P.copper);
    const colors = [k.P.a,k.P.b,k.P.c].map(c => k.mat(c,{glow:.25}));
    const bars = order.slice(0,count).map(i => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(.24,.23,.56),copper);
      bar.position.set(...point(i,.8,1.93));
      bar.rotation.z = i*2*Math.PI/count;
      group.add(bar);
      return bar;
    });
    const wires = order.slice(0,3).map((i,j) => {
      const wire = k.tube(coil(i).map(v => V(...v)),.065,colors[j]);
      group.add(wire);
      return wire;
    });
    return { group,bars,wires,colors,copper,wave };
  });
  return { object, view:{az:36,el:28,dist:10}, update(_,p) {
    for (const s of sets) {
      s.group.visible = p.wave === s.wave;
      s.wires.forEach((w,i) => {w.visible=i<p.n;});
      s.bars.forEach((b,i) => { b.material=i<=p.n?s.colors[Math.max(0,i-1)]:s.copper; });
    }
  }};
}
