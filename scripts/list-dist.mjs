import { readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist');
const out = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else out.push({ as: relative(root, p).split('\\').join('/'), path: p });
  }
})(root);
console.log(JSON.stringify(out, null, 1));
console.error(`${out.length} files`);
