import { extrude, ringShape, rod, THREE } from '../../../stage/kit';
import type { Label, SceneFactory } from '../../../stage/types';
import { roundRotor, salientRotor, slipRings, statorCoils, statorCore, type StatorSize } from './sync-machine.parts';

export type SyncPart = 'core' | 'coil' | 'pole' | 'ring';
export interface SyncPartsParams {
  /** 0 = 조립, 1 = 분해 */
  apart: number;
  /** 돌극형(수차발전기)과 원통형(터빈발전기) */
  kind: 'salient' | 'round';
  pick: SyncPart | null;
}
const CUT: [number, number] = [Math.PI * 0.55, Math.PI * 2.05];
const SIZE: Record<SyncPartsParams['kind'], StatorSize & { r: number; hub: number; out: number }> = {
  salient: { poles: 8, q: 1, rIn: 1.42, rOut: 1.95, L: 0.75, r: 1.35, hub: 0.78, out: 2.3 },
  round: { poles: 2, q: 4, rIn: 0.72, rOut: 1.3, L: 2.7, r: 0.65, hub: 0, out: 3.3 },
};

/** 동기발전기의 부품. 축은 z. 회전자 묶음(자극, 축, 슬립링)이 앞으로 빠져나온다 */
const syncPartsScene: SceneFactory<SyncPartsParams> = (k) => {
  const { P } = k;
  const g = new THREE.Group();
  const kinds = (['salient', 'round'] as const).map((kind) => {
    const s = SIZE[kind];
    const all = new THREE.Group();
    const core = new THREE.Group();
    core.add(statorCore(k, { ...s, cut: CUT }));
    const frame = new THREE.Mesh(extrude(ringShape(s.rOut, s.rOut + 0.09, ...CUT), s.L + 0.2), k.mat(P.paint, { metal: 0.35, rough: 0.45 }));
    core.add(frame);
    const coil = statorCoils(k, s, { a: P.a, b: P.b, c: P.c }, kind === 'salient' ? 0.055 : 0.04).group;
    const pole = kind === 'salient' ? salientRotor(k, { poles: 8, r: s.r, hub: s.hub, L: s.L }) : roundRotor(k, { r: s.r, L: s.L });
    const shaft = k.mesh(rod(kind === 'salient' ? 0.24 : 0.2, s.L + 2, 40), k.mat(P.steel, { metal: 0.85, rough: 0.25 }));
    const { rings, brushes } = slipRings(k, s.L / 2 + 0.75, 0.36);
    const ring = new THREE.Group(); ring.add(rings, brushes);
    const rotor = new THREE.Group(); rotor.add(pole, shaft, ring);
    all.add(core, coil, rotor);
    g.add(all);
    return { kind, all, rotor, out: s.out, parts: { core, coil, pole, ring } as Record<SyncPart, THREE.Object3D>, shaft };
  });

  // 고르지 않은 부품을 흐리게 할 때 쓰는 물감
  const faded = new Map<THREE.Material, THREE.Material>();
  const fade = (m: THREE.Material) => { let f = faded.get(m); if (!f) { f = m.clone(); f.transparent = true; f.opacity = 0.13; f.depthWrite = false; faded.set(m, f); } return f; };
  const skins: { mesh: THREE.Mesh; id: SyncPart | null; own: THREE.Material | THREE.Material[]; dim: THREE.Material | THREE.Material[] }[] = [];
  for (const q of kinds) for (const [id, o] of [...Object.entries(q.parts), [null, q.shaft]] as [SyncPart | null, THREE.Object3D][]) o.traverse((m) => {
    if (m instanceof THREE.Mesh) skins.push({ mesh: m, id, own: m.material, dim: Array.isArray(m.material) ? m.material.map(fade) : fade(m.material) });
  });

  const spot = (parent: THREE.Object3D, x: number, y: number, z: number) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  const labels: Label<SyncPartsParams>[] = kinds.flatMap(({ kind, parts }): Label<SyncPartsParams>[] => {
    const s = SIZE[kind];
    const show = (p: SyncPartsParams) => p.kind === kind && p.apart > 0.6 && !p.pick;
    return [
      { text: '전기자', at: spot(parts.core, 0, s.rOut + 0.25, -s.L / 2), show },
      { text: '회전계자', at: spot(parts.pole, 0, s.r + 0.25, 0), show },
      { text: '슬립링', at: spot(parts.ring, 0, -0.62, s.L / 2 + 0.62), show, facing: [0, 0, 1] },
    ];
  });
  return {
    view: { az: 38, el: 16, dist: 11 },
    object: g,
    labels,
    update(_, p) {
      for (const q of kinds) { q.all.visible = q.kind === p.kind; q.rotor.position.z = q.out * p.apart; }
      for (const s of skins) s.mesh.material = p.pick && p.pick !== s.id ? s.dim : s.own;
    },
  };
};
export default syncPartsScene;
