import { Box3, Mesh, type Object3D, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { makeKit, readPalette } from '../../../stage/kit';
import { aim, eyeOf } from '../../../stage/view';
import type { Scene3D, View } from '../../../stage/types';
import { HUNG, VIEWS as LINE_VIEWS } from './overhead.math';
import overhead from './overhead.scene';
import { CAP_LOW, CAP_TOP, center, PIN_END, PIN_TOP, PITCH, PROFILE, RIM, SOCKET, VIEWS } from './suspension.math';
import suspension from './suspension.scene';

const kit = () => makeKit(readPalette(document.body));
/** 단면 모양의 높이 y 에서 안쪽과 바깥쪽 반지름 */
function across(part: keyof typeof PROFILE, y: number): number[] {
  const q = PROFILE[part];
  const out: number[] = [];
  q.forEach(([r, h], i) => { const [s, t] = q[(i + 1) % q.length]; if ((h - y) * (t - y) < 0) out.push(r + ((s - r) * (y - h)) / (t - h)); });
  return out.sort((a, b) => a - b);
}
/** 카메라에서 그 점을 볼 때 맨 앞에 있는 부품의 이름 */
function front(scene: Scene3D<{ mode: number }>, mode: number, view: View, at: [number, number, number]) {
  scene.update(0, { mode });
  scene.object.updateMatrixWorld(true);
  const camera = new PerspectiveCamera();
  aim(camera, eyeOf(view), 1);
  const ray = new Raycaster(camera.position, new Vector3(...at).sub(camera.position).normalize());
  const seen: Mesh[] = [];
  scene.object.traverseVisible((o) => { if (o instanceof Mesh) seen.push(o); });
  let o: Object3D | null = ray.intersectObjects(seen, false)[0]?.object ?? null;
  while (o && !o.name) o = o.parent;
  return o?.name;
}

it('캡은 사기 머리를 밖에서 덮고 핀은 그 속에 있어 두 쇠붙이가 닿지 않는다', () => {
  for (const y of [0.1, 0.14, 0.18]) {
    const [pin] = across('pin', y);
    const [inside, outside] = across('shell', y);
    const [cap] = across('cap', y);
    expect(pin).toBeLessThan(inside);
    expect(inside).toBeLessThan(outside);
    expect(outside).toBeLessThan(cap);
  }
  expect(CAP_LOW).toBeLessThan(PIN_TOP);
  expect(Math.max(...PROFILE.shell.map(([r]) => r))).toBe(RIM);
});

it('핀의 공이 다음 장의 캡 속에 걸린다', () => {
  const ball = PIN_END + PITCH;
  expect(center(0) - center(1)).toBe(PITCH);
  expect(ball).toBeGreaterThan(SOCKET);
  expect(ball).toBeLessThan(CAP_TOP);
  // 공은 오목한 자리보다 가늘고 목보다 굵다
  expect(Math.max(...across('pin', PIN_END + 0.05))).toBeGreaterThan(0.075);
  expect(Math.max(...across('pin', PIN_END + 0.05))).toBeLessThan(0.125);
});

it('돌려 보아도 현수애자의 이름표 자리에는 그 이름의 부품이 맨 앞에 있다', () => {
  const s = suspension(kit()) as Scene3D<{ mode: number }>;
  const same = (text: string) => (text === '사기' ? '갓' : text === '다음 장의 캡' ? '캡' : text);
  for (const mode of [0, 1, 2, 3]) for (const turn of mode === 1 ? [-30, 0, 30] : [0, 60, 120, 180, 240, 300]) for (const l of s.labels!) {
    if (l.show && !l.show({ mode })) continue;
    const view = { ...VIEWS[mode], az: VIEWS[mode].az + turn };
    // 축 위에 있지 않은 부품은 돌리면 다른 부품 뒤로 간다. 처음 자리에서만 본다
    if (mode !== 1 && turn && !['캡', '갓', '핀'].includes(l.text as string)) continue;
    expect(front(s, mode, view, l.at as [number, number, number]), `${mode} ${turn} ${l.text}`).toBe(same(l.text as string));
  }
});

/** 그 이름의 부품이 가장 길게 뻗은 축 */
function along(scene: Scene3D<{ mode: number }>, name: string) {
  scene.object.updateMatrixWorld(true);
  const size = new Box3().setFromObject(scene.object.getObjectByName(name)!).getSize(new Vector3()).toArray();
  return 'xyz'[size.indexOf(Math.max(...size))];
}

it('두 그림 모두 완금은 전선과 직각이고 세 상은 저마다 완금 끝에 매달린다', () => {
  const s = overhead(kit()) as Scene3D<{ mode: number }>;
  const disc = suspension(kit()) as Scene3D<{ mode: number }>;
  expect([along(disc, '완금'), along(disc, '전선')]).toEqual(['z', 'x']);
  expect(along(s, '전선')).toBe('z');
  expect(HUNG).toHaveLength(3);
  for (const text of ['완금', '애자련', '클램프']) {
    const l = s.labels!.find((x) => x.text === text && x.show!({ mode: 2 }))!;
    expect(front(s, 2, LINE_VIEWS[2], l.at as [number, number, number]), text).toBe(text);
  }
});
