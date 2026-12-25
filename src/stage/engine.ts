import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Clock } from '../motion/clock';
import { onFrame, prefersStill, wake } from '../motion/clock';
import { makeKit, readPalette } from './kit';
import type { Label, Scene3D, SceneFactory, View } from './types';
import { aim, eyeOf, type Eye } from './view';

/**
 * 그리는 장치는 앱에 하나만 둔다. 휴대폰 브라우저는 WebGL 장면을 몇 개까지만 열어 주므로,
 * 하나로 그린 다음 각 그림의 2D 캔버스에 옮겨 담는다.
 */
let shared: { gl: THREE.WebGLRenderer; env: THREE.Texture } | undefined;
const stages = new Set<{ rebuild(): void }>();
/** 장치를 잃고 새로 만들기까지 기다리는 동안에는 그리지 않는다 */
let waiting = false;

function device() {
  if (shared) return shared;
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  gl.setClearColor(0x000000, 0);
  const pm = new THREE.PMREMGenerator(gl);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  gl.domElement.addEventListener('webglcontextlost', (e) => {
    // three 가 이 알림을 받으면 장치를 되살려 달라고 한다. 새로 만들 것이므로 막고 치운다(되살아나면 장치가 둘이 된다)
    e.stopImmediatePropagation();
    gl.dispose();
    if (shared?.gl === gl) shared = undefined;
    waiting = true;
    setTimeout(() => { waiting = false; stages.forEach((s) => s.rebuild()); }, 300);
  }, { once: true, capture: true });
  shared = { gl, env };
  return shared;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export class StageView<P> {
  private world = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
  private made!: Scene3D<P>;
  private eye!: Eye;
  private goal: Eye | null = null;
  private home!: Eye;
  private spin = { az: 0, el: 0 };
  private dirty = true;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private offs: (() => void)[] = [];
  private tags: { el: HTMLElement; w: number }[] = [];
  visible = true;
  onMoved?: (moved: boolean) => void;
  /** 만든 뒤에 그리지 못하게 되었을 때. 부른 쪽이 치우고 안내를 보인다 */
  onFail?: () => void;

  constructor(
    private canvas: HTMLCanvasElement, private overlay: HTMLElement, private factory: SceneFactory<P>,
    private params: P, private clock?: Clock, view?: View,
  ) {
    device();
    this.build();
    this.home = eyeOf(view ?? this.made.view);
    this.eye = { ...this.home };
    this.offs.push(onFrame((dt) => this.frame(dt)));
    if (clock) this.offs.push(clock.subscribe(() => this.touch()));
    stages.add(this);
  }

  private build() {
    const kit = makeKit(readPalette(this.canvas));
    this.world.clear();
    this.made = this.factory(kit);
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(4, 7, 9);
    const back = new THREE.DirectionalLight(0xffffff, 0.7);
    back.position.set(-6, 3, -7);
    this.world.environment = device().env;
    this.world.environmentIntensity = 0.62;
    this.world.add(this.made.object, sun, back, new THREE.HemisphereLight(0xffffff, 0x8890a0, 0.5));
    this.overlay.replaceChildren();
    this.tags = (this.made.labels ?? []).map((l) => {
      const d = document.createElement('span');
      d.className = 'stage-tag';
      if (l.color) d.style.color = `var(${l.color})`;
      this.overlay.append(d);
      return { el: d, w: 0 };
    });
  }
  /** 테마가 바뀌거나 그래픽 장치가 끊겼을 때 다시 만든다. 보던 자리는 그대로다 */
  rebuild() { this.guard(() => { this.free(); this.build(); this.touch(); }); }
  private guard(work: () => void) { try { work(); } catch (e) { console.error(e); this.onFail?.(); } }

  setParams(p: P) { this.params = p; this.touch(); }
  setView(v: View) { this.home = eyeOf(v); this.fly(this.home); }
  reset() { this.fly(this.home); this.onMoved?.(false); }
  private fly(to: Eye) {
    this.spin = { az: 0, el: 0 };
    if (prefersStill()) { this.eye = { ...to }; this.goal = null; } else {
      const turn = ((((to.az - this.eye.az + 180) % 360) + 360) % 360) - 180; // 가까운 쪽으로 돈다
      this.eye.az = to.az - turn;
      this.goal = { ...to };
    }
    this.touch();
  }
  turn(dAz: number, dEl: number) {
    this.goal = null;
    this.eye.az += dAz; this.eye.el = clamp(this.eye.el + dEl, -80, 80);
    this.spin = { az: dAz, el: dEl };
    this.onMoved?.(true); this.touch();
  }
  /** 손을 떼면 조금 더 돌다 멈춘다 */
  release(coast: boolean) { if (!coast || prefersStill()) this.spin = { az: 0, el: 0 }; else this.coasting = true; this.touch(); }
  private coasting = false;
  zoom(k: number) { this.goal = null; this.eye.dist = clamp(this.eye.dist * k, this.home.dist * 0.35, this.home.dist * 2.2); this.onMoved?.(true); this.touch(); }
  hold() { this.coasting = false; this.spin = { az: 0, el: 0 }; }

  resize(w: number, h: number, dpr: number) {
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.touch(); this.guard(() => this.draw());
  }
  touch() { this.dirty = true; wake(); }

  private frame(dt: number): boolean {
    if (!this.visible || !this.w || waiting) return false;
    let moving = false;
    if (this.goal) {
      const k = 1 - Math.exp(-dt * 6);
      let far = 0;
      for (const key of ['az', 'el', 'dist', 'x', 'y', 'z'] as const) { const d = this.goal[key] - this.eye[key]; this.eye[key] += d * k; far = Math.max(far, Math.abs(d) / (key === 'az' || key === 'el' ? 1 : 0.02)); }
      if (far < 0.3) { this.eye = { ...this.goal }; this.goal = null; }
      moving = true;
    } else if (this.coasting) {
      const k = Math.exp(-dt * 5);
      this.spin.az *= k; this.spin.el *= k;
      this.eye.az += this.spin.az; this.eye.el = clamp(this.eye.el + this.spin.el, -80, 80);
      if (Math.abs(this.spin.az) + Math.abs(this.spin.el) < 0.02) this.coasting = false;
      moving = true;
    }
    if (moving || this.dirty) { this.dirty = false; this.guard(() => this.draw()); return true; }
    return false;
  }

  draw() {
    const { w, h, dpr } = this;
    if (!w || !h || waiting) return;
    const { gl } = device();
    const t = this.clock?.t ?? 0;
    this.made.update(t, this.params);
    aim(this.camera, this.eye, w / h);
    const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
    const el0 = gl.domElement;
    if (el0.width < pw || el0.height < ph) gl.setSize(Math.max(el0.width, pw), Math.max(el0.height, ph), false);
    gl.setViewport(0, 0, pw, ph);
    gl.setScissor(0, 0, pw, ph);
    gl.setScissorTest(true);
    gl.clear();
    gl.render(this.world, this.camera);
    const ctx = this.canvas.getContext('2d');
    if (ctx) { ctx.clearRect(0, 0, pw, ph); ctx.drawImage(el0, 0, el0.height - ph, pw, ph, 0, 0, pw, ph); }
    this.placeTags(t);
  }

  private placeTags(t: number) {
    const labels = this.made.labels as Label<P>[] | undefined;
    if (!labels) return;
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const toEye = new THREE.Vector3();
    const put: { tag: HTMLElement; x: number; y: number; w: number }[] = [];
    labels.forEach((l, i) => {
      const rec = this.tags[i];
      const tag = rec.el;
      const shown = l.show ? l.show(this.params) : true;
      if (!shown) { tag.style.display = 'none'; return; }
      if (Array.isArray(l.at)) v.fromArray(l.at); else l.at.getWorldPosition(v);
      const text = typeof l.text === 'function' ? l.text(t, this.params) : l.text;
      tag.style.display = '';
      if (tag.textContent !== text) { tag.textContent = text; rec.w = 0; }
      if (!rec.w) rec.w = tag.offsetWidth;
      let dim = false;
      if (l.facing) {
        n.fromArray(l.facing); if (!Array.isArray(l.at)) n.transformDirection(l.at.matrixWorld);
        dim = toEye.copy(this.camera.position).sub(v).normalize().dot(n) < 0.05;
      }
      v.project(this.camera);
      tag.style.opacity = dim ? '0.25' : '1';
      const half = rec.w / 2 + 4;
      const [ox, oy] = l.off ?? [0, 0];
      put.push({ tag, x: clamp(((v.x + 1) / 2) * this.w + ox, half, this.w - half), y: clamp(((1 - v.y) / 2) * this.h + oy, 14, this.h - 14), w: rec.w });
    });
    // 겹치는 이름표는 위아래로 조금씩 밀어 떼어 놓는다
    for (let turn = 0; turn < 4; turn++) for (let i = 0; i < put.length; i++) for (let j = i + 1; j < put.length; j++) {
      const [a, b] = [put[i], put[j]];
      const dy = b.y - a.y;
      if (Math.abs(a.x - b.x) >= (a.w + b.w) / 2 + 2 || Math.abs(dy) >= 22) continue;
      const push = (22 - Math.abs(dy)) / 2;
      const s = dy >= 0 ? 1 : -1;
      a.y -= s * push; b.y += s * push;
    }
    for (const q of put) q.tag.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) translate(-50%, -50%)`;
  }

  private free() {
    this.world.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      const ms = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      ms.forEach((x) => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); });
    });
  }
  dispose() { this.offs.forEach((f) => f()); stages.delete(this); this.free(); this.overlay.replaceChildren(); this.canvas.width = this.canvas.height = 0; }
}
