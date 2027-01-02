import { THREE, V } from '../../../stage/kit';
import { box, heads, trace } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import type { Vec } from './current.math';
import { CUT, HALF, ONE, barB, barH, within, type Bar } from './magnet.math';

export interface MagnetParams { show: 'out' | 'b' | 'h' | 'cut' }

const inside = (p: THREE.Vector3, bars: readonly Bar[]) => within(p.toArray() as Vec, bars);
const mirror = (p: THREE.Vector3) => V(p.x, -p.y, p.z);
/** 이어지는 점들 가운데 keep 인 토막들 */
function runs(line: THREE.Vector3[], keep: (p: THREE.Vector3) => boolean): THREE.Vector3[][] {
  const out: THREE.Vector3[][] = [];
  let now: THREE.Vector3[] = [];
  for (const p of line) {
    if (keep(p)) now.push(p);
    else if (now.length) { out.push([...now, p]); now = []; }
  }
  if (now.length) out.push(now);
  return out.filter((r) => r.length > 4);
}

const magnetLines: SceneFactory<MagnetParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const line = mat(P.b, { rough: 0.5, glow: 0.22 });

  const field = (bars: readonly Bar[], f: typeof barB) => (p: THREE.Vector3, out: THREE.Vector3) => out.set(...f([p.x, p.y, p.z], bars));
  /** y = 0 에서 위로 나간 B 의 선. 아래 절반은 거울에 비친 모습이라 잇는다 */
  const fromMiddle = (bars: readonly Bar[]) => {
    const seeds: [number, number][] = [];
    for (let k = 0; k < 6; k++) for (const [r, turn] of [[0.13, 0], [0.27, 30]]) {
      const f = ((k * 60 + turn) * Math.PI) / 180;
      seeds.push([r * Math.cos(f), r * Math.sin(f)]);
    }
    return seeds.map(([x, z]) => {
      const up = trace(field(bars, barB), V(x, 0, z), { step: 0.05, max: 500, bound: 2.7, stop: (p) => p.y < 0 });
      return [...up.slice(1).map(mirror).reverse(), ...up];
    });
  };
  const draw = (g: THREE.Group, lines: THREE.Vector3[][], at: number[], size = 0.14) => {
    for (const l of lines) {
      g.add(kit.tube(l, 0.012, line, false, Math.min(160, l.length)));
      g.add(heads(l, line, at, size));
    }
  };
  const tubes = (g: THREE.Group, lines: THREE.Vector3[][]) => { for (const l of lines) g.add(kit.tube(l, 0.012, line, false, Math.min(120, l.length))); };

  const red = (o: number) => mat(P.north, { rough: 0.4, opacity: o });
  const blue = (o: number) => mat(P.south, { rough: 0.4, opacity: o });
  const body = (bars: readonly Bar[], o: number) => {
    const g = new THREE.Group();
    for (const b of bars) {
      const h = (b.y1 - b.y0) / 2;
      g.add(box(2 * HALF.a, h, 2 * HALF.c, red(o), [0, b.y1 - h / 2, 0], 0.015), box(2 * HALF.a, h, 2 * HALF.c, blue(o), [0, b.y0 + h / 2, 0], 0.015));
    }
    return g;
  };

  // 자석 하나
  const whole = fromMiddle(ONE);
  const outer = new THREE.Group();
  const innerB = new THREE.Group();
  const innerH = new THREE.Group();
  for (const l of whole) {
    const out = runs(l, (p) => !inside(p, ONE));
    tubes(outer, out);
    // 옆면 가까이를 짧게 도는 선에도 작은 촉을 달아 방향이 빠지지 않게 한다
    for (const r of out) if (r.length > 12) outer.add(heads(r, line, [0.5], r.length > 30 ? 0.15 : 0.11));
    draw(innerB, runs(l, (p) => inside(p, ONE)), [0.42], 0.15);
  }
  // H 의 선: N 면 바로 안쪽에서 S 면까지. 옆면으로 나갔다가 다시 들어오기도 한다. 아래 절반은 거울에 비친 모습이다
  for (const [x, z] of [[0, 0.19], [0.14, 0], [-0.14, 0], [0, -0.19], [0.27, 0.1], [-0.27, -0.1]]) {
    const top = trace(field(ONE, barH), V(x, 0.97, z), { step: 0.04, max: 300, bound: 2.7, stop: (p) => p.y < 0 });
    draw(innerH, [[...top, ...top.slice(0, -1).map(mirror).reverse()]], [0.3, 0.72], 0.14);
  }
  const solid = body(ONE, 1);
  const clear = body(ONE, 0.2);
  const wayB = kit.arrow(P.b, 0.05, 0.24).set3([0, -0.5, 0], [0, 1, 0], 1);
  const wayH = kit.arrow(P.b, 0.05, 0.24).set3([0, 0.5, 0], [0, -1, 0], 1);
  innerB.add(wayB);
  innerH.add(wayH);
  const one = new THREE.Group();
  one.add(outer, innerB, innerH, solid, clear);

  // 자른 자석 둘
  const two = new THREE.Group();
  const halves = fromMiddle(CUT);
  halves.forEach((l, i) => {
    const out = runs(l, (p) => !inside(p, CUT));
    tubes(two, out);
    for (const r of out) {
      if (r.length > 30) two.add(heads(r, line, [0.5], 0.15));
      // 틈의 선은 짧아 앞쪽의 세 가닥에만 촉을 단다. 아래의 새 N 에서 위의 새 S 로 향한다
      else if ([1, 3, 5].includes(i) && r.some((p) => Math.abs(p.y) < 0.1)) two.add(heads(r, line, [0.5], 0.13));
    }
  });
  two.add(body(CUT, 1));
  root.add(one, two);

  return {
    view: { az: 26, el: 14, dist: 11.4 },
    object: root,
    labels: [
      { text: 'N', at: [-HALF.a, 0.8, HALF.c], color: '--pole-n', off: [-13, 0], show: (p) => p.show !== 'cut' },
      { text: 'S', at: [-HALF.a, -0.8, HALF.c], color: '--pole-s', off: [-13, 0], show: (p) => p.show !== 'cut' },
      { text: '속의 B', at: [HALF.a, 0.1, HALF.c], color: '--ph-b', off: [30, 0], show: (p) => p.show === 'b' },
      { text: '속의 H', at: [HALF.a, 0.1, HALF.c], color: '--ph-b', off: [30, 0], show: (p) => p.show === 'h' },
      { text: 'N', at: [-HALF.a, 1.15, HALF.c], color: '--pole-n', off: [-13, 0], show: (p) => p.show === 'cut' },
      { text: '새 S', at: [-HALF.a, 0.38, HALF.c], color: '--pole-s', off: [-20, 0], show: (p) => p.show === 'cut' },
      { text: '새 N', at: [-HALF.a, -0.38, HALF.c], color: '--pole-n', off: [-20, 0], show: (p) => p.show === 'cut' },
      { text: 'S', at: [-HALF.a, -1.15, HALF.c], color: '--pole-s', off: [-13, 0], show: (p) => p.show === 'cut' },
    ],
    update(_, p) {
      one.visible = p.show !== 'cut';
      two.visible = p.show === 'cut';
      solid.visible = p.show === 'out';
      clear.visible = !solid.visible;
      innerB.visible = p.show === 'b';
      innerH.visible = p.show === 'h';
    },
  };
};
export default magnetLines;
