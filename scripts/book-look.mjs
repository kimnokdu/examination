/**
 * 기본서 한 절을 휴대폰 크기의 크롬으로 열어 글과 그림을 찍는다.
 *   node scripts/book-look.mjs mc/5-1                 글 전체(접힌 풀이도 펼쳐서)와 그림마다 모든 상태, 크게 보기
 *   node scripts/book-look.mjs mc/5-1 slip-torque     그림 하나만. page 라고 쓰면 글만, glance 라고 쓰면 모든 그림의 첫 모습과 끝 모습만 한 장에
 *   덧붙이기: --dark 어두운 화면, --wide 펼친 폴드 크기(829x690)의 글, --keep 새로 빌드하지 않기
 *             --soft 그래픽 장치 없이 3D를 그리기(느리다. 리눅스에서는 늘 이렇게 한다)
 * 3D 그림은 단계마다 옆과 뒤로 돌린 모습을 따로 한 장(…-돌림.png)에 찍는다.
 * 그림은 .book-look/ 에 남고(다시 찍으면 덮이고, 글이나 코드보다 먼저 찍은 것은 지운다), 화면을 벗어난 식과 표, 콘솔 오류를 함께 알려 준다.
 * 글을 찍을 때는 글자 수를 세고, 접은 폴드(344)부터 펼친 폴드(829)까지 네 폭에서 식과 표가 넘치는지 잰다.
 *
 * 그림 하나에서 볼 것만 골라 크게 찍기 (적은 것을 모두 짝지어 찍는다. 파일 이름은 …-골라.png)
 *   node scripts/book-look.mjs em/1-3 field-lines --steps 1,4 --turns 0,60,120:30
 *     --steps 장면 번호, --press "단추|단추", --values 첫 막대의 값, --times 시간 막대(0~1), --turns 옆으로[:위로] 돌린 각(10도 단위), --zoom 배율(1.4)
 *     --stage 3D 부분만 잘라 찍기. 작은 화살표와 이름표는 --stage --zoom 2 로 네 칸 이하씩 찍어야 보인다
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { build } from 'vite';

const args = process.argv.slice(2);
const CHOICES = ['--steps', '--press', '--values', '--times', '--turns', '--zoom'];
const [page, only] = args.filter((a, i) => !a.startsWith('--') && !CHOICES.includes(args[i - 1]));
const has = (f) => args.includes(f);
const pick = (f, split = ',') => (has(f) ? args[args.indexOf(f) + 1].split(split) : [null]);
const chosen = has('--stage') || CHOICES.some(has);
if (!/^\w+\/\d+-\d+$/.test(page ?? '')) { console.error('쓰는 법: node scripts/book-look.mjs <과목>/<장>-<절> [그림 이름|page] [--dark] [--wide] [--keep]'); process.exit(2); }
if ((chosen || has('--stage')) && (!only || only === 'page' || only === 'glance')) { console.error('골라 찍으려면 그림 이름을 적는다'); process.exit(2); }
const OUT = '.book-look';
const DIST = path.join(OUT, 'dist');
const [W, H] = has('--wide') ? [829, 690] : [360, 740];
/** 식과 표가 넘치는지 재는 화면: 접은 폴드, 작은 휴대폰, 펼친 폴드를 세운 것과 눕힌 것 */
const SIZES = [[344, 740], [360, 740], [690, 829], [829, 690]];
/** 마크다운에서 읽는 글만 남긴다: 식, 그림 줄, 검산 줄, 표의 금, 링크의 주소, 기호를 뺀다 */
const plain = (md) => md.replace(/\$\$[^$]*\$\$|\$[^$]*\$/g, '').split(/\r?\n/).filter((l) => !/^(::fig|::viz|@check|---|\|[-|]+$)/.test(l)).join(' ')
  .replace(/\]\([^)]*\)/g, '').replace(/:::|[#*|[]/g, '').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 글이나 코드를 고치기 전에 찍은 사진은 지금 모습이 아니다
const newest = Math.max(...fs.readdirSync('src', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => fs.statSync(path.join(f.parentPath, f.name)).mtimeMs));
for (const f of fs.existsSync(OUT) ? fs.readdirSync(OUT) : []) if (f.startsWith(page.replace('/', '-') + '-') && f.endsWith('.png') && fs.statSync(path.join(OUT, f)).mtimeMs < newest) fs.rmSync(path.join(OUT, f));

if (!has('--keep') || !fs.existsSync(path.join(DIST, 'index.html'))) await build({ mode: 'embed', logLevel: 'error', build: { outDir: DIST, emptyOutDir: true } });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const web = http.createServer((req, res) => {
  const f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!fs.existsSync(f)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => web.listen(0, '127.0.0.1', r));

const EXE = [process.env.CHROME, process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
if (!EXE) throw new Error('크롬을 찾지 못했다. CHROME 에 실행 파일의 자리를 적어 준다');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'book-look-'));
// 화면을 합치는 일은 그래픽 장치에 맡기지 않는다. 맡기면 사진 한 장에 1초 넘게 걸린다(3D는 그대로 그래픽 장치가 그린다).
// 클라우드의 리눅스에는 그래픽 장치가 없고, 관리자 계정이라 크롬의 샌드박스를 켤 수 없다. 여는 것은 방금 빌드한 앱뿐이다
const soft = process.platform === 'linux' || has('--soft');
const gpu = soft ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] : ['--enable-gpu', '--disable-gpu-compositing'];
if (process.getuid?.() === 0) gpu.push('--no-sandbox');
const proc = spawn(EXE, ['--headless=new', '--ignore-gpu-blocklist', ...gpu, '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', '--disable-sync', '--lang=ko', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const limit = setTimeout(() => { console.error('너무 오래 걸려 멈췄다'); proc.kill(); process.exit(3); }, soft ? 900_000 : 200_000);

const ws = new WebSocket(await new Promise((ok) => { let s = ''; proc.stderr.on('data', (d) => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) ok(m[1]); }); }));
await new Promise((r) => { ws.onopen = r; });
let id = 0;
const waiting = new Map();
const problems = new Set();
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.no(new Error(JSON.stringify(m.error))); else w.ok(m.result); }
  if (m.method === 'Runtime.exceptionThrown') problems.add('오류: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.add('콘솔: ' + m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300));
};
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
async function tab(width, height, scale) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s('Page.enable'); await s('Runtime.enable');
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: scale > 1 });
  const ev = async (f, ...a) => {
    const r = await s('Runtime.evaluate', { expression: `(${f})(...${JSON.stringify(a)})`, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const shot = async (clip) => (await s('Page.captureScreenshot', { format: 'png', ...(clip && { clip: { ...clip, scale: 1 } }) })).data;
  const size = (w, h) => s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: scale > 1 });
  const grow = (h) => size(width, h);
  return { s, ev, shot, size, grow, targetId };
}

/** 찍은 조각을 줄지어 붙여 한 장으로 만든다 */
async function sheet(name, shots, columns, zoom = 1) {
  const t = await tab(1200, 900, 1);
  const size = await t.ev((shots, columns, zoom) => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.cssText = `margin:0;padding:12px;display:grid;gap:12px;grid-template-columns:repeat(${Math.min(columns, shots.length)},max-content);width:max-content;background:#8a8f99;font:600 13px sans-serif`;
    for (const { png, w, title } of shots) {
      const f = document.createElement('figure'); f.style.margin = 0;
      const i = new Image(); i.src = 'data:image/png;base64,' + png; i.style.cssText = `display:block;width:${w * zoom}px`;
      const c = document.createElement('figcaption'); c.textContent = title; c.style.cssText = `width:${w * zoom}px;padding-bottom:4px;color:#fff`;
      f.append(c, i); document.body.append(f);
    }
    return Promise.all([...document.images].map((i) => i.decode())).then(() => [document.body.offsetWidth, Math.ceil(Math.max(...[...document.images].map((i) => i.getBoundingClientRect().bottom))) + 12]);
  }, shots, columns, zoom);
  const file = path.join(OUT, `${page.replace('/', '-')}-${name}${has('--dark') ? '-dark' : ''}${has('--wide') ? '-wide' : ''}.png`);
  await t.s('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: false });
  fs.writeFileSync(file, Buffer.from(await t.shot(), 'base64'));
  await send('Target.closeTarget', { targetId: t.targetId });
  console.log(file.replaceAll('\\', '/'), `(${shots.length}장, ${size.join('x')})`);
}

try {
  const t = await tab(W, H, 2);
  // 동작 줄이기를 켜면 움직이던 것이 멈춘 채로 곧바로 다음 모습이 된다
  await t.s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, ...(has('--dark') ? [{ name: 'prefers-color-scheme', value: 'dark' }] : [])] });
  await t.s('Page.addScriptToEvaluateOnNewDocument', { source: "localStorage.setItem('jg-turned','1')" });
  await t.s('Page.navigate', { url: `http://127.0.0.1:${web.address().port}/#/book/${page}` });
  const names = await t.ev(async () => {
    for (let i = 0; i < 100 && (!document.querySelector('.book-end') || document.querySelector('.bookfig.wait')); i++) await new Promise((r) => setTimeout(r, 100));
    await document.fonts.ready;
    if (!document.querySelector('.book-end')) return null;
    document.head.insertAdjacentHTML('beforeend', '<style>.app-header,.tabbar{display:none!important}</style>');
    return [...document.querySelectorAll('.figcol')].map((f, i) => f.dataset.name ?? String(i));
  });
  if (!names) throw new Error(`${page} 절을 열지 못했다. 글 파일과 목차를 살핀다`);
  const settle = () => t.ev(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const near = (e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    await wait(120);
    for (let i = 0; i < 80 && [...document.querySelectorAll('.stage-note')].some((n) => near(n) && n.textContent.includes('불러오는')); i++) await wait(100);
    await wait(180);
  });

  if (!only || only === 'page') {
    console.log(`글자 수 ${plain(fs.readFileSync(`src/book/${page.replace(/^(\w+)\/(\d+)-/, '$1/$2/$2-')}.md`, 'utf8')).length.toLocaleString('ko')} (수식은 빼고, 빈칸은 넣고)`);
    await t.ev(() => { for (const d of document.querySelectorAll('.prose details, .book-box details')) d.open = true; });
    const total = await t.ev(() => document.documentElement.scrollHeight);
    const shots = [];
    for (let y = 0; y < total; y += H) { await t.ev((y) => scrollTo(0, y), y); await settle(); shots.push({ png: await t.shot(), w: W, title: `${page} ${shots.length + 1}` }); }
    const per = has('--wide') ? 6 : 12;
    for (let i = 0; i < shots.length; i += per) await sheet(`page${i / per + 1}`, shots.slice(i, i + per), has('--wide') ? 3 : 6);
    const over = new Map();
    for (const [w, h] of SIZES) {
      await t.size(w, h);
      await sleep(250);
      for (const [what, px] of await t.ev(() => [
        ...(document.documentElement.scrollWidth > innerWidth ? [['화면이 옆으로 넘친다', document.documentElement.scrollWidth - innerWidth]] : []),
        ...[...document.querySelectorAll('.katex-display, .table-wrap')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => [`옆으로 밀어야 다 보인다: ${(e.matches('.table-wrap') ? '표 ' + e.textContent : e.querySelector('annotation').textContent).slice(0, 70)}`, e.scrollWidth - e.clientWidth]),
        ...[...document.querySelectorAll('.prose .katex')].filter((k) => !k.closest('.katex-display') && [...k.querySelectorAll('.katex-base')].some((b, i, all) => i > 0 && b.getBoundingClientRect().left < all[i - 1].getBoundingClientRect().left)).map((k) => [`줄 안의 식이 두 줄로 갈라진다($$…$$ 로 따로 세운다): ${k.querySelector('annotation').textContent.slice(0, 70)}`, 0]),
      ])) over.set(what, [...(over.get(what) ?? []), px ? `${w}에서 ${px}px` : `${w}`]);
    }
    await t.size(W, H);
    for (const [what, at] of over) problems.add(`폭 ${at.join(', ')} — ${what}`);
  }

  const glance = [];
  for (const [k, name] of names.entries()) {
    if (only && only !== name && only !== 'glance') continue;
    const at = (f, ...a) => t.ev(`(k, ...a) => { const fig = document.querySelectorAll('.figcol')[k].querySelector('.bookfig'); return (${f})(fig, ...a); }`, k, ...a);
    const shots = [];
    const rect = () => at((f) => { const b = f.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height }; });
    const take = async (title) => { await settle(); const r = await rect(); shots.push({ png: await t.shot(r), w: r.width, title }); };
    /** 3D 부분만 찍는다 */
    const stage = async () => { await settle(); const r = await at((f) => { const b = f.querySelector('.stage').getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height }; }); return { png: await t.shot(r), w: r.width }; };
    const key = (k, n) => at((f, k, n) => { const s = f.querySelector('.stage'); for (let i = 0; i < n; i++) s.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); }, k, n);
    /** 처음 자리에서 옆으로 az, 위로 el 만큼 돌린다 */
    const turnTo = async (az, el = 0) => { await settle(); await key('Home', 1); await settle(); await key(az > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(az) / 10); await key(el > 0 ? 'ArrowUp' : 'ArrowDown', Math.abs(el) / 10); };
    // 그림이 통째로 들어가게 화면을 늘인 뒤 그림을 맨 위로 올린다
    await t.grow(Math.max(H, Math.ceil((await rect()).height) + 160));
    await at((f) => { f.scrollIntoView({ block: 'start' }); scrollBy(0, -8); });
    const FREE = '.guide, .timebar, figcaption, .stage';
    await at((f, FREE) => {
      window.__free = (f, q) => [...f.querySelectorAll(q)].filter((e) => !e.closest(FREE));
      window.__set = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    }, FREE);
    const time = (v) => at((f, v) => { window.__set(f.querySelector('.timebar input'), v); }, v);
    const slide = (i, v) => at((f, i, v) => { window.__set(window.__free(f, 'input[type=range]')[i], v); }, i, v);
    const list = () => at((f) => window.__free(f, 'button').map((b) => b.textContent));
    /** 이름으로 단추를 누르고, 같은 줄에서 먼저 눌려 있던 단추의 이름을 돌려준다. 그런 단추가 없으면 null */
    const press = (name) => at((f, name) => {
      const b = window.__free(f, 'button').find((x) => x.textContent === name);
      if (!b) return null;
      const on = [...b.parentElement.querySelectorAll('[aria-pressed=true]')].map((x) => x.textContent);
      b.click();
      return on;
    }, name);
    const step = (way, n) => at((f, way, n) => { const [back, next] = f.querySelectorAll('.guide-head button'); return (async () => { for (let i = 0; i < n; i++) { (way > 0 ? next : back).click(); await new Promise((r) => setTimeout(r, 30)); } })(); }, way, n);
    const { steps, hasTime } = await at((f) => ({ steps: Number(f.querySelector('.guide-head small')?.textContent.split('/')[1] ?? 0), hasTime: !!f.querySelector('.timebar') }));
    const buttons = await list();
    if (only === 'glance') {
      if (hasTime) await time(0.3);
      await take(name);
      if (steps) { await step(1, steps - 1); await take(`${name} 장면 ${steps}`); }
      glance.push(...shots);
      continue;
    }
    // 단추를 누르면 막대의 끝이 바뀌는 그림이 있어 그때그때 다시 읽는다
    const ranges = () => at((f) => window.__free(f, 'input[type=range]').map((r) => [r.getAttribute('aria-label') ?? r.closest('label')?.querySelector('span').textContent ?? '막대', Number(r.min), Number(r.max), Number(r.value)]));

    if (chosen) {
      let now = 1;
      for (const b of pick('--press', '|')) for (const st of pick('--steps')) for (const v of pick('--values')) for (const q of pick('--times')) for (const turn of pick('--turns')) {
        // '권선형>슬립링' 은 차례로 누른다
        for (const name of b?.split('>') ?? []) if (await press(name) === null) throw new Error(`단추 '${name}' 가 없다. 있는 것: ${(await list()).join(' | ')}`);
        if (st) { await step(st - now, Math.abs(st - now)); now = Number(st); }
        if (v) await slide(0, v);
        if (q) await time(q);
        if (turn) await turnTo(...turn.split(':').map(Number));
        const title = [b && `'${b}'`, st && `장면 ${st}`, v && `막대 ${v}`, q && `시간 ${q}`, turn && `돌림 ${turn}`].filter(Boolean).join(' ') || '처음';
        if (has('--stage')) shots.push({ ...(await stage()), title }); else await take(title);
      }
      await sheet(`${name.replace('/', '-')}-골라`, shots, 4, Number(pick('--zoom')[0] ?? 1.4));
      continue;
    }

    /** 막대마다 양 끝을 찍고 처음 값으로 돌려놓는다 */
    const ends = async (when) => {
      for (const [i, [label, min, max, start]] of (await ranges()).entries()) {
        for (const v of [min, max]) if (v !== start) { await slide(i, v); await take(`${when}${label} = ${v}`); }
        await slide(i, start);
      }
    };
    // 단계마다 때를 둘 찍는다. 한 바퀴에 걸쳐 결말이 나는 그림은 끝 무렵을 보아야 안다
    const moments = async (title) => {
      if (!hasTime) return take(title);
      for (const q of [0.3, 0.9]) { await time(q); await take(`${title} 시간 ${q}`); }
    };
    // 돌려야 보이는 것이 있다: 뒤로 간 이름표, 겹쳐 있던 화살표
    const turned = [];
    const around = async (title) => {
      if (!(await at((f) => !!f.querySelector('.stage')))) return;
      for (const az of [-90, 90, 180]) { await turnTo(az); turned.push({ ...(await stage()), title: `${title} 돌림 ${az}` }); }
      await key('Home', 1);
    };
    await moments(steps ? '장면 1' : '처음');
    await around(steps ? '장면 1' : '처음');
    if (steps) { for (let i = 2; i <= steps; i++) { await step(1, 1); await moments(`장면 ${i}`); await around(`장면 ${i}`); } await step(-1, steps - 1); }
    if (hasTime && steps < 4) for (const v of [0.05, 0.6]) { await time(v); await take(`시간 ${v}`); }
    if (hasTime) await time(0.3);
    await ends('');
    // 단추마다 막대의 끝도 본다. 가짓수가 많으면 마지막 단추에서만
    const bars = (await ranges()).length;
    for (const [i, b] of buttons.entries()) {
      const before = await press(b);
      if (!before) continue;
      await take(`단추 '${b}'`);
      if (buttons.length * bars <= 6 || i === buttons.length - 1) await ends(`'${b}' `);
      // 눌러서 새로 나온 단추도 찍고, 처음 단추들이 다시 나오게 되돌린다
      const fresh = (await list()).filter((x) => !buttons.includes(x));
      for (const x of fresh) if (await press(x)) await take(`'${b}' 다음 '${x}'`);
      if (fresh.length && before[0]) await press(before[0]);
    }
    // 크게 보기로 화면을 가득 채운 모습
    const full = () => at((f) => { f.querySelector('figcaption button').click(); });
    await t.size(W, H);
    await full();
    await settle();
    shots.push({ png: await t.shot(), w: W, title: '크게 보기' });
    await full();
    await settle();
    await sheet(name.replace('/', '-'), shots, 6);
    if (turned.length) await sheet(`${name.replace('/', '-')}-돌림`, turned, 6);
  }
  if (glance.length) await sheet('glance', glance, 4);
  for (const x of problems) console.log('!', x);
  if (problems.size === 0) console.log('화면을 벗어난 식·표와 콘솔 오류 없음');
} finally {
  clearTimeout(limit);
  const gone = new Promise((r) => proc.once('exit', r));
  send('Browser.close').catch(() => {});
  await Promise.race([gone, sleep(5000)]);
  web.close(); ws.close(); proc.kill();
  // 크롬이 파일을 늦게 놓을 때가 있다. 남더라도 임시 폴더다
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch { /* 그대로 둔다 */ }
}
