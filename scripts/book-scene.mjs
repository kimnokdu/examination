/**
 * 3D 장면과 셈을 브라우저 없이 node에서 부른다. 막대를 끝에서 끝까지 훑는 셈에 쓴다. 스크립트는 어디에 두어도 된다.
 *
 *   import { open } from 'file:///<작업 폴더>/scripts/book-scene.mjs';
 *   const { scene, all, math, THREE, seen, px } = await open('em/1/equipotential');
 *   scene.update(0, { shape: 'one', volt: 3 });      때와 값으로 모든 자리를 다시 정한다. 그다음 scene.object 를 뒤져 자리를 읽는다
 *   seen({ az: 90, el: 30, dist: 11 }, p)            그 자리에서 본 이름표 [{ text, x, y, dim }] (휴대폰 화면의 픽셀. dim 은 흐려진 것)
 *   px(new THREE.Vector3(1, 0, 0))                   바로 앞의 seen 과 같은 자리에서 본 점의 [x, y]
 *
 * all 은 장면 파일이 내보낸 것, math 는 곁의 이름.math.ts 가 내보낸 것이다. 장면이 없는 그림은 math 만 나온다.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replaceAll('\\', '/');
const ENTRY = 'virtual:book-scene';

export async function open(name, { w = 328, aspect = 0.86 } = {}) {
  const at = `${ROOT}src/book/${name}`;
  const has = (kind) => fs.existsSync(`${at}.${kind}.ts`);
  if (!has('scene') && !has('math')) throw new Error(`${name}.scene.ts 도 ${name}.math.ts 도 없다`);
  const code = [
    has('scene') && `export * as all from '${at}.scene.ts'; export { default as make } from '${at}.scene.ts';`,
    has('math') && `export * as math from '${at}.math.ts';`,
    `export { makeKit, readPalette, THREE } from '${ROOT}src/stage/kit.ts'; export { aim, eyeOf } from '${ROOT}src/stage/view.ts';`,
  ].filter(Boolean).join('\n');
  const file = `scene-${name.replaceAll('/', '-')}-${process.pid}.mjs`;
  await build({
    root: ROOT, configFile: false, logLevel: 'error',
    plugins: [{ name: 'entry', resolveId: (id) => (id === ENTRY ? id : null), load: (id) => (id === ENTRY ? code : null) }],
    build: { ssr: true, outDir: '.book-look', emptyOutDir: false, copyPublicDir: false, rolldownOptions: { input: ENTRY, output: { entryFileNames: file } } },
  });
  const made = path.join(ROOT, '.book-look', file);
  const m = await import(pathToFileURL(made).href);
  fs.rmSync(made);

  const { THREE, aim, eyeOf } = m;
  // node 에는 화면의 색이 없다. 밝은 화면의 색을 쓴다
  globalThis.getComputedStyle ??= () => ({ getPropertyValue: () => '' });
  const scene = m.make?.(m.makeKit(m.readPalette(null)));
  const camera = new THREE.PerspectiveCamera();
  const px = (v) => { const q = v.clone().project(camera); return [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * w * aspect]; };
  const seen = (view, p, t = 0) => {
    scene.update(t, p);
    scene.object.updateMatrixWorld(true);
    aim(camera, eyeOf(view ?? scene.view), 1 / aspect);
    return (scene.labels ?? []).filter((l) => !l.show || l.show(p)).map((l) => {
      const v = Array.isArray(l.at) ? new THREE.Vector3(...l.at) : l.at.getWorldPosition(new THREE.Vector3());
      const out = l.facing && new THREE.Vector3(...l.facing);
      if (out && !Array.isArray(l.at)) out.transformDirection(l.at.matrixWorld);
      const [x, y] = px(v);
      return { text: typeof l.text === 'function' ? l.text(t, p) : l.text, x: x + (l.off?.[0] ?? 0), y: y + (l.off?.[1] ?? 0), dim: !!out && camera.position.clone().sub(v).normalize().dot(out) < 0.05 };
    });
  };
  return { scene, all: m.all, math: m.math, THREE, seen, px };
}
