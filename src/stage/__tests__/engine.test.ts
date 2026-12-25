import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { InstancedMesh } from 'three';
import type { SceneFactory } from '../types';

/** 그래픽 장치를 흉내 낸다. able 을 끄면 새 장치를 만들 수 없다 */
const gpu = vi.hoisted(() => ({ able: true, made: [] as { domElement: HTMLCanvasElement; dispose: ReturnType<typeof vi.fn>; render: ReturnType<typeof vi.fn> }[] }));
vi.mock('three', async (real) => ({
  ...(await real<object>()),
  WebGLRenderer: class {
    domElement = document.createElement('canvas');
    dispose = vi.fn();
    render = vi.fn();
    constructor() {
      if (!gpu.able) throw new Error('Error creating WebGL context.');
      this.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault()); // three 도 되살려 달라고 한다
      gpu.made.push(this);
    }
    setClearColor() {} setSize() {} setViewport() {} setScissor() {} setScissorTest() {} clear() {}
  },
  PMREMGenerator: class { fromScene() { return { texture: null }; } dispose() {} },
}));

let frames: FrameRequestCallback[] = [];
const frame = () => { const now = frames; frames = []; for (const f of now) f(performance.now()); };
/** 지금 장치를 잃는다. 되살려 달라고 했으면 false */
const lose = () => gpu.made.at(-1)!.domElement.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));

let StageView: typeof import('../engine')['StageView'];
let THREE: typeof import('three');
beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules(); // 장치는 앱에 하나라 시험마다 새로 부른다
  Object.assign(gpu, { able: true, made: [] });
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  ({ StageView } = await import('../engine'));
  THREE = await import('three');
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const open = (update: (t: number, p: { bad?: boolean }) => void = () => {}, object = new THREE.Group()) => {
  const factory: SceneFactory<{ bad?: boolean }> = () => ({ view: { az: 0, el: 0, dist: 9 }, object, update });
  const view = new StageView(document.createElement('canvas'), document.createElement('div'), factory, {});
  view.onFail = vi.fn(() => view.dispose());
  view.resize(100, 80, 1);
  return view;
};

it('장치를 잃으면 옛 장치를 치우고, 하나만 새로 만들어 모든 그림을 이어 그린다', () => {
  const views = [open(), open()];
  expect(gpu.made).toHaveLength(1);
  expect(lose()).toBe(true); // 되살려 달라고 하지 않는다
  expect(gpu.made[0].dispose).toHaveBeenCalledTimes(1);
  views[0].touch(); frame();
  expect(gpu.made).toHaveLength(1); // 새로 만들 때까지 그리지 않고 기다린다
  vi.advanceTimersByTime(300); frame();
  expect(gpu.made).toHaveLength(2);
  expect(gpu.made[1].render).toHaveBeenCalledTimes(2);
  for (const v of views) expect(v.onFail).not.toHaveBeenCalled();
});

it('새 장치를 만들지 못하면 그림마다 알리고, 장치가 돌아오면 새 그림은 다시 그린다', () => {
  const views = [open(), open()];
  gpu.able = false;
  lose();
  vi.advanceTimersByTime(300);
  for (const v of views) expect(v.onFail).toHaveBeenCalledTimes(1);
  expect(() => open()).toThrow();
  gpu.able = true;
  const next = open();
  next.touch(); frame();
  expect(gpu.made.at(-1)!.render).toHaveBeenCalledTimes(2);
});

it('장면 하나가 던져도 그 그림만 알리고 다른 그림은 계속 그린다', () => {
  const bad = open((_, p) => { if (p.bad) throw new Error('장면이 틀렸다'); });
  const seen = vi.fn();
  const good = open(seen);
  bad.setParams({ bad: true });
  frame();
  expect(bad.onFail).toHaveBeenCalledTimes(1);
  seen.mockClear();
  good.touch(); frame();
  expect(seen).toHaveBeenCalledTimes(1);
  expect(bad.onFail).toHaveBeenCalledTimes(1);
});

it('치울 때 똑같은 것 여럿(InstancedMesh)의 버퍼도 비운다', () => {
  const many: InstancedMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 3);
  const gone = vi.fn();
  many.addEventListener('dispose', gone);
  open(undefined, new THREE.Group().add(many)).dispose();
  expect(gone).toHaveBeenCalledTimes(1);
});
