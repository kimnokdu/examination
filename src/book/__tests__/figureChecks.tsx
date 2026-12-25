import type { ComponentType } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { InstancedMesh, Mesh, PerspectiveCamera, Vector3, type BufferAttribute } from 'three';
import { beforeAll, expect, it, vi } from 'vitest';
import type { SubjectId } from '../../content/types';
import type { StageProps } from '../../stage/Stage';
import { makeKit, readPalette } from '../../stage/kit';
import type { Scene3D } from '../../stage/types';
import { aim, eyeOf } from '../../stage/view';
import { dotProblems, edgeProblems, lineProblems, RAW_SUB, textProblems } from '../../visuals/__tests__/textBoxes';
import { chosen } from './chosen';
import { walk } from './walk';

/** 지금 화면에 있는 3D 그림이 받은 값. jsdom 에는 WebGL 이 없어 화면 대신 값을 붙잡아 장면을 따로 세운다 */
const shown = vi.hoisted(() => ({ stage: null as unknown, all: [] as unknown[] }));
vi.mock('../../stage/Stage', () => ({ Stage: (p: StageProps<unknown>) => { shown.stage = p; shown.all.push(p); return <div className="stage" role="img" aria-label={p.label} />; } }));
// 부드럽게 옮겨 가는 그림은 다 옮긴 모습을 본다
vi.mock('../../motion/clock', async (real) => ({ ...(await real<object>()), prefersStill: () => true }));

const FIGURES = import.meta.glob<{ default: ComponentType }>('../*/*/*.tsx');

/** 장면 하나가 휴대폰에서 매끄럽게 돌 만한 크기 */
const MAX_TRIANGLES = 150_000;
const MAX_MESHES = 500;

/** 이미 살핀 좌표. 바뀌면 version 이 커진다 */
const looked = new WeakMap<object, number>();
/** 꼭짓점이나 InstancedMesh 의 자리에 수가 아닌 것이 있는가 */
function broken(a: BufferAttribute | undefined): boolean {
  if (!a || looked.get(a) === a.version) return false;
  for (const v of a.array) if (!Number.isFinite(v)) return true;
  looked.set(a, a.version);
  return false;
}

/** 다시 그리기만 해도 장면이나 보는 자리가 새로 만들어지는 그림. 장면을 다시 짓거나 돌려 둔 자리가 되돌아간다 */
export function remade(Figure: ComponentType): string[] {
  const out = new Set<string>();
  const page = () => <MemoryRouter><Figure /></MemoryRouter>;
  const { container, rerender, unmount } = render(page());
  const take = () => { shown.all = []; rerender(page()); return shown.all as StageProps<unknown>[]; };
  for (;;) {
    const [a, b] = [take(), take()];
    a.forEach((p, i) => {
      if (p.scene !== b[i]?.scene) out.add('그릴 때마다 scene 을 새로 만든다. 컴포넌트 밖에 둔다');
      if (p.view !== b[i]?.view) out.add('그릴 때마다 view 를 새로 만든다. 컴포넌트 밖에 두거나 useMemo 로 묶는다');
    });
    const next = container.querySelector<HTMLButtonElement>('.guide .next');
    if (!next || next.disabled) break;
    fireEvent.click(next);
  }
  unmount();
  return [...out];
}

export function sceneProblems(scene: Scene3D<unknown>, { params, view, aspect = 0.86 }: StageProps<unknown>, t: number): string[] {
  const out: string[] = [];
  scene.update(t, params);
  scene.object.updateMatrixWorld(true);
  scene.object.traverse((o) => {
    if (!o.matrixWorld.elements.every(Number.isFinite)) out.push(`자리가 수가 아닌 물체: ${o.name || o.type}`);
    if (o instanceof Mesh && broken(o.geometry.attributes.position as BufferAttribute)) out.push(`꼭짓점이 수가 아닌 물체: ${o.name || o.type}`);
    if (o instanceof InstancedMesh && broken(o.instanceMatrix)) out.push(`늘어놓은 자리가 수가 아닌 물체: ${o.name || o.type}`);
  });
  const camera = new PerspectiveCamera();
  aim(camera, eyeOf(view ?? scene.view), 1 / aspect);
  const v = new Vector3();
  for (const l of scene.labels ?? []) {
    if (l.show && !l.show(params)) continue;
    const text = typeof l.text === 'function' ? l.text(t, params) : l.text;
    if (Array.isArray(l.at)) v.fromArray(l.at); else l.at.getWorldPosition(v);
    v.project(camera);
    if (!text || RAW_SUB.test(text) || /NaN|undefined|\$|\*\*/.test(text)) out.push(`이름표의 글자가 이상하다: '${text}'`);
    if (!(Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1)) out.push(`이름표가 그림 밖에 있다: ${text} (${v.x.toFixed(2)}, ${v.y.toFixed(2)})`);
  }
  return out;
}

/** 지금 보이는 것만 센다 */
function size(scene: Scene3D<unknown>) {
  let [triangles, meshes] = [0, 0];
  scene.object.traverseVisible((o) => {
    if (!(o instanceof Mesh)) return;
    meshes++;
    const g = o.geometry;
    triangles += ((g.index ?? g.attributes.position).count / 3) * (o instanceof InstancedMesh ? o.count : 1);
  });
  return { triangles, meshes };
}

/** 한 과목의 그림을 모두 살핀다. 과목마다 시험 파일을 나누어 함께 돌린다 */
export function checkFigures(subject: SubjectId) {
  beforeAll(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  const paths = Object.keys(FIGURES).filter((p) => p.startsWith(`../${subject}/`) && chosen(p.slice(3)));
  it.runIf(paths.length === 0)('아직 그림이 없다', () => {});
  it.each(paths)('%s: 모든 상태에서 그림이 성하고 글자가 겹치지 않는다', async (path) => {
    const { default: Figure } = await FIGURES[path]();
    shown.stage = null;
    const states: { p: StageProps<unknown>; t: number; where: string }[] = [];
    // 같은 문제는 처음 나온 상태와 횟수만 적는다
    const problems = new Map<string, { where: string; times: number }>();
    const add = (where: string, what: string) => { const p = problems.get(what); if (p) p.times++; else problems.set(what, { where, times: 1 }); };
    walk(Figure, (c, where) => {
      if (/NaN|undefined|Infinity/.test(c.innerHTML)) add(where, '셈이 깨진 값이 화면에 나온다');
      for (const svg of c.querySelectorAll('svg.viz-svg')) for (const p of [...textProblems(svg), ...lineProblems(svg), ...dotProblems(svg), ...edgeProblems(svg)]) add(where, p);
      for (const el of c.querySelectorAll('figcaption, p, button, output, label')) if (RAW_SUB.test([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(''))) add(where, `아래첨자를 바꾸지 않은 글자: ${el.textContent}`);
      // KaTeX 는 던지지 않고 붉은 글자를 남긴다
      for (const el of c.querySelectorAll('.katex-error')) add(where, `깨진 식: ${el.textContent}`);
      if (/\$|\*\*/.test(c.textContent!)) add(where, `글에 남은 $ 나 **: ${/.{0,12}(\$|\*\*).{0,12}/.exec(c.textContent!)![0]}`);
      if ((shown.stage as StageProps<unknown> | null)?.clock && !c.querySelector('.timebar')) add(where, '움직이는데 멈출 시간 막대(TimeBar)가 없다');
      if (shown.stage) { const p = shown.stage as StageProps<unknown>; states.push({ p, t: p.clock?.t ?? 0, where }); }
    });
    for (const x of remade(Figure)) add('다시 그리기', x);
    const made = new Map<StageProps<unknown>['scene'], Scene3D<unknown>>();
    for (const { p, t, where } of states) {
      let scene = made.get(p.scene);
      if (!scene) {
        scene = (await p.scene()).default(makeKit(readPalette(document.body)));
        made.set(p.scene, scene);
      }
      for (const x of sceneProblems(scene, p, t)) add(where, x);
      const s = size(scene);
      if (s.triangles > MAX_TRIANGLES || s.meshes > MAX_MESHES) add(where, `장면이 너무 무겁다: 삼각형 ${Math.round(s.triangles / 1000)}천 개, 물체 ${s.meshes}개`);
    }
    expect([...problems].map(([what, { where, times }]) => `${what} (${where}${times > 1 ? ` 등 ${times}번` : ''})`)).toEqual([]);
  });
}
