import { THREE, V, extrude, ringShape, rod, slottedDisc, type Kit } from '../../../stage/kit';
import type { Label, Scene3D } from '../../../stage/types';
import { POLE_ARC, poleAt, POLES, SPAN, winding } from './winding.math';

type Params = { wave: boolean; n: number };
/** 파권에서 도착한 편의 번호를 편과 이웃한 이름에서 비켜 놓는 거리 */
const WAVE_OFF: [number, number][] = [[16,14],[30,10],[-14,16]];

export default function coils(k: Kit): Scene3D<Params> {
  const object = new THREE.Group();
  const labels: Label<Params>[] = [];
  const sets = [false,true].map(wave => {
    const group = new THREE.Group();
    object.add(group);
    const { count, step, point, coil, order, angle } = winding(wave);
    const core = new THREE.Mesh(extrude(slottedDisc({ r:1.72, rSlot:1.27, n:count, width:.15, first:Math.PI/2 }),1.88), k.mat(k.P.steel,{metal:.3}));
    const shaft = new THREE.Mesh(rod(.3,4.6), k.mat(k.P.iron,{metal:.5}));
    const hub = new THREE.Mesh(rod(.66,.54), k.mat(k.P.iron,{rough:.8}));
    hub.position.z = 1.93;
    group.add(core,shaft,hub);

    for (let q = 0; q < POLES; q++) {
      const mid = angle(poleAt(count,q));
      const half = POLE_ARC*Math.PI/POLES;
      const north = q%2 === 0;
      const pole = new THREE.Mesh(extrude(ringShape(1.86,2.1,mid-half,mid+half),1.88), k.mat(north?k.P.north:k.P.south,{opacity:.28}));
      group.add(pole);
      labels.push({ text:north?'N':'S', at:[2.32*Math.cos(mid),2.32*Math.sin(mid),0], color:north?'--pole-n':'--pole-s', show:p=>p.wave===wave });
    }

    // 쓰지 않는 편은 코일과 헷갈리지 않게 쇠빛으로 둔다
    const idle = k.mat(k.P.steel,{metal:.3});
    const start = k.mat(k.P.text);
    const colors = [k.P.a,k.P.b,k.P.c].map(c => k.mat(c,{glow:.25}));
    const bars = order.slice(0,count).map(i => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(.24,.23,.56),idle);
      bar.position.set(...point(i,.8,1.93));
      bar.rotation.z = angle(i)-Math.PI/2;
      group.add(bar);
      return bar;
    });
    const wires = order.slice(0,3).map((i,j) => {
      const wire = k.tube(coil(i).map(v => V(...v)),.065,colors[j]);
      group.add(wire);
      // 맨 나중에 켠 코일에만 번호를 붙인다
      const show = (p:Params) => p.wave===wave && p.n===j+1;
      const color = '--ph-'+'abc'[j];
      for (const slot of [i,i+SPAN]) labels.push({ text:`슬롯 ${slot%count+1}`, at:point(slot,1.98,1), color, show, facing:[0,0,1], off:slot===12?[24,30]:[0,0] });
      labels.push({ text:`${(i+step)%count+1}편`, at:point(i+step,.8,2.24), color, show, facing:[0,0,1], off:wave?WAVE_OFF[j]:[-20,6] });
      return wire;
    });
    labels.push({ text:'출발 1편', at:point(0,.8,2.24), show:p=>p.wave===wave, facing:[0,0,1], off:wave?[28,-14]:[30,-8] });
    return { group,bars,wires,colors,idle,start,wave };
  });
  return { object, labels, view:{az:-32,el:24,dist:10.5}, update(_,p) {
    for (const s of sets) {
      s.group.visible = p.wave === s.wave;
      s.wires.forEach((w,i) => {w.visible=i<p.n;});
      s.bars.forEach((b,i) => { b.material = i===0 ? s.start : i<=p.n ? s.colors[i-1] : s.idle; });
    }
  }};
}
