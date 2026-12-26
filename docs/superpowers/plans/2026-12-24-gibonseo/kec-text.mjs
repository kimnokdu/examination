import fs from 'node:fs';
const base = 'https://www.law.go.kr/viewer/DATA/ADMRUL/2100000270772/2025/12/SKIN/160132559/';
const cacheFile = 'kec-pages.json'; const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
const dec = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
export async function page(n) {
  if (cache[n] !== undefined) return cache[n];
  // 클라우드에서는 NODE_USE_ENV_PROXY=1 을 앞에 붙인다. 가끔 연결이 끊겨 조금 쉬었다 다시 부른다.
  let x = '';
  for (let k = 0; ; k++) {
    try { await new Promise((r) => setTimeout(r, 400 + 3000 * k)); const r = await fetch(`${base}thumbnailxml/${n}.xml?`); if (!r.ok) return ''; x = await r.text(); break; }
    catch (e) { if (k === 4) { save(); throw e; } }
  }
  let lastT = null, out = '';
  for (const m of x.matchAll(/<text l='([\d.]+)' t='([\d.]+)' w='([\d.]+)' h='([\d.]+)' >([^<]*)<\/text>/g)) { const h = +m[4], t = +m[2]; const ch = dec(m[5]); if (ch === '' && h === 0) { out += '\n'; continue; } out += ch; }
  cache[n] = out.replace(/\n+/g, '\n'); return cache[n];
}
export const save = () => fs.writeFileSync(cacheFile, JSON.stringify(cache));
if (process.argv[2] === 'map') {
  for (let n = 0; n < 1234; n += 20) { const t = await page(n); const cl = [...t.matchAll(/(?:^|\n)\s*(\d{3}(?:\.\d+){0,3})\s+[가-힣]/g)].map((m) => m[1]); console.log(n, cl.slice(0, 6).join(' '), '|', t.slice(0, 40).replace(/\n/g, ' ')); }
  save();
} else if (process.argv[2] === 'read') {
  for (const a of process.argv.slice(3)) { const [s, e] = a.split('-').map(Number); for (let n = s; n <= (e ?? s); n++) console.log(`--- p${n}\n${await page(n)}`); }
  save();
}
