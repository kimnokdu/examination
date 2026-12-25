import { describe, expect, it } from 'vitest';
import { PerspectiveCamera } from 'three';
import { arcPoints, Arrow3, extrude, makeKit, readPalette, slottedDisc, slottedRing, THREE, V } from '../kit';
import { Beads, chargeLines, coulomb, evenly, ring, trace, veil } from '../parts';
import { aim, eyeOf } from '../view';

const kit = makeKit(readPalette(document.documentElement));
const area = (s: THREE.Shape) => Math.abs(THREE.ShapeUtils.area(s.getPoints())) - s.holes.reduce((a, h) => a + Math.abs(THREE.ShapeUtils.area(h.getPoints())), 0);

describe('보는 자리', () => {
  const see = (view: Parameters<typeof eyeOf>[0], aspect: number, p: [number, number, number]) => { const c = new PerspectiveCamera(); aim(c, eyeOf(view), aspect); return V(...p).project(c); };
  it('바라보는 점이 한가운데에 온다', () => {
    const at = see({ az: 40, el: 20, dist: 9, target: [1, 2, 3] }, 1.2, [1, 2, 3]);
    expect(Math.hypot(at.x, at.y)).toBeLessThan(1e-6);
  });
  it('수평각 0 은 +z 에서 보고, 커지면 오른쪽(+x)으로 돌아간다', () => {
    expect(see({ az: 0, el: 0, dist: 9 }, 1, [1, 0, 0]).x).toBeGreaterThan(0);
    expect(see({ az: 90, el: 0, dist: 9 }, 1, [0, 0, 1]).x).toBeLessThan(0);
  });
  it('세로로 긴 화면에서도 좌우가 잘리지 않는다', () => {
    const [wide, tall] = [1, 0.6].map((a) => see({ az: 0, el: 0, dist: 9 }, a, [2, 0, 0]).x);
    expect(tall).toBeCloseTo(wide);
  });
});

describe('3D 부품', () => {
  it('화살표는 from 에서 시작해 길이만큼 가고, 음수면 거꾸로 간다', () => {
    const tip = (len: number) => { const a = new Arrow3(kit.mat('#000')).set3([1, 0, 0], [0, 0, 2], len); a.updateMatrixWorld(true); return new THREE.Box3().setFromObject(a); };
    expect(tip(1.5).max.z).toBeCloseTo(1.5);
    expect(tip(-1.5).min.z).toBeCloseTo(-1.5);
    expect(new Arrow3(kit.mat('#000')).set3([0, 0, 0], [0, 1, 0], 0).visible).toBe(false);
  });
  it('홈을 낸 철심은 홈의 수만큼 얇아진다', () => {
    const full = Math.PI * (1.6 ** 2 - 1);
    const ring = area(slottedRing({ rIn: 1, rOut: 1.6, rSlot: 1.3, n: 12, width: 0.2 }));
    expect(ring).toBeLessThan(full - 12 * 0.2 * 0.25);
    expect(ring).toBeGreaterThan(full - 12 * 0.2 * 0.4);
    expect(area(slottedDisc({ r: 1, rSlot: 0.8, n: 10, width: 0.2 }))).toBeLessThan(Math.PI - 10 * 0.2 * 0.15);
  });
  it('늘인 모양은 z = 0 이 한가운데다', () => {
    const g = extrude(new THREE.Shape(arcPoints(1, 0, 2 * Math.PI).slice(0, -1)), 3);
    g.computeBoundingBox();
    expect([g.boundingBox!.min.z, g.boundingBox!.max.z]).toEqual([-1.5, 1.5]);
  });
  it('전기력선은 전계를 따라가고, 거꾸로도 그린다', () => {
    const away = (p: THREE.Vector3, out: THREE.Vector3) => out.copy(p).divideScalar(p.length() ** 3);
    const line = trace(away, V(0.3, 0.3, 0), { step: 0.05, bound: 2 });
    const end = line[line.length - 1];
    expect(end.x).toBeCloseTo(end.y);
    expect(end.length()).toBeGreaterThan(1.9);
    const back = trace(away, V(1, 0, 0), { step: 0.05, bound: 2, back: true, stop: (p) => p.length() < 0.2 });
    expect(back[back.length - 1].length()).toBeLessThan(0.25);
  });
  it('점전하의 전기력선은 전하량만큼 나오고, 크기가 같은 +와 − 의 한가운데 평면을 직각으로 지난다', () => {
    const pair = [{ q: 1, at: V(0.3, 1, 0) }, { q: -1, at: V(0.3, -1, 0) }];
    const lines = chargeLines(pair, { bound: 6 });
    expect(lines.filter((l) => l[0].distanceTo(pair[0].at) < 0.27)).toHaveLength(24);
    let crossed = 0;
    for (const l of lines) {
      const i = l.findIndex((p, k) => k > 0 && l[k - 1].y > 0 && p.y <= 0);
      if (i < 0) continue;
      crossed++;
      const d = l[i].clone().sub(l[i - 1]).normalize();
      expect(d.y).toBeLessThan(-0.995);
    }
    expect(crossed).toBeGreaterThanOrEqual(18); // 나머지는 멀리 나가 그림 밖에서 이어진다
    expect(coulomb(pair)(V(2, 0, 1), V(0, 0, 0)).normalize().y).toBeCloseTo(-1);
    expect(chargeLines([{ q: 2, at: V(-1, 0, 0) }, { q: 1, at: V(1, 0.5, 0) }, { q: 1, at: V(0, -1, 1) }])).toHaveLength(96);
  });
  it('구슬은 선을 고르게 나눠 갖고, 한 바퀴면 제자리로 돌아온다', () => {
    const line = [V(0, 0, 0), V(4, 0, 0)];
    const b = new Beads(line, kit.mat('#000'), { n: 4, r: 0.1 });
    const xs = (s: number) => { b.move(s); const m = new THREE.Matrix4(); return [0, 1, 2, 3].map((i) => { (b as unknown as THREE.InstancedMesh).getMatrixAt(i, m); return m.elements[12]; }).sort((x, y) => x - y); };
    const [p, q] = [xs(0), xs(1)];
    p.forEach((x, i) => expect(q[i]).toBeCloseTo(x));
    expect(p[1] - p[0]).toBeCloseTo(1);
  });
  it('고리는 바닥에 눕고, 비치는 면은 뒤에서도 보인다', () => {
    const b = new THREE.Box3().setFromObject(ring(2, kit.mat('#000'), 0.01));
    expect([b.max.x, b.max.y, b.max.z].map((v) => +v.toFixed(2))).toEqual([2.01, 0.01, 2.01]);
    const m = veil(kit, new THREE.SphereGeometry(1)).material as THREE.MeshStandardMaterial;
    expect([m.transparent, m.depthWrite, m.side]).toEqual([true, false, THREE.DoubleSide]);
  });
  it('들쭉날쭉한 점들을 같은 간격으로 다시 나눈다', () => {
    const pts = evenly([V(0, 0, 0), V(0.1, 0, 0), V(3, 0, 0), V(3, 1, 0)], 4);
    expect(pts.map((p) => [p.x, p.y].map((v) => +v.toFixed(6)))).toEqual([[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]]);
    const ring = evenly([V(0, 0, 0), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0)], 4, true);
    expect(ring[4].distanceTo(ring[0])).toBeLessThan(1e-9);
  });
});
