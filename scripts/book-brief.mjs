/**
 * 기본서 집필 지시서: node scripts/book-brief.mjs em 1 1-4 1-5 > 지시서.md
 * 맡은 절마다 다룰 출제기준 항목, 나눠 맡은 몫, 그릴 그림, 이어지는 요점 카드와 문제를 모은다. 절을 적지 않으면 그 장 전부.
 * 검토하는 사람이 풀이를 보지 않고 먼저 풀 수 있게 예제의 물음만 뽑으려면: node scripts/book-brief.mjs em 1 1-4 --ask
 */
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const [subject, chapterNo, ...only] = args.filter((a) => a !== '--ask');
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const plan = '../docs/superpowers/plans/2026-12-24-gibonseo/';
const { name, chapters } = JSON.parse(read('../src/book/outline.json'))[subject];
const { concepts, questions } = await import(`../src/content/${subject}.ts`);

/** 출제기준의 세부항목: '1.5' → ['전위', '전위 및 전위차의 정의 / …'] */
const items = new Map();
let [part, main] = ['', ''];
for (const line of read(`${plan}scope.md`).split(/\r?\n/)) {
  if (line.startsWith('## ')) part = line.slice(3).trim();
  else if (line.startsWith('### ')) main = /^### (\d+)\./.exec(line)[1];
  else if (part === name) {
    const m = /^- \*\*(\d+)\.\s*(.*?)\*\*\s*—\s*(.*)$/.exec(line);
    if (m) items.set(`${main}.${m[1]}`, [m[2], m[3].trim()]);
  }
}

/** 과목의 기호와 절마다의 몫: 'em/*' → '전하 Q, …', 'em/1-6' → '두 방정식의 유도와 뜻은 1-4에, …' */
const notes = new Map([...read(`${plan}notes.md`).matchAll(/^- ([a-z]+\/(?:\*|[\d-]+)): (.*?)\r?$/gm)].map((m) => [m[1], m[2]]));

const all = chapters.flatMap((c) => c.pages);
const chapter = chapters.find((c) => c.n === Number(chapterNo));
const mine = only.length ? only : chapter.pages.map((p) => p.id);
if (args.includes('--ask')) {
  for (const id of mine) for (const [, title, ask] of read(`../src/book/${subject}/${chapter.n}/${id}.md`).matchAll(/^:::(예제.*?)\r?\n([\s\S]*?)^---\r?$/gm)) console.log(`## ${id} ${title}\n\n${ask.trim()}\n`);
  process.exit();
}
const label = (p) => (p ? `${p.id} ${p.title}` : '없음');
const out = [
  `# 지시서: ${name} ${chapter.n}장 ${chapter.title} — ${mine.join(', ')}`, '',
  `- 폴더: \`src/book/${subject}/${chapter.n}/\``,
  `- 이 장의 절: ${chapter.pages.map(label).join(', ')}`,
  `- 기호와 말: ${notes.get(`${subject}/*`)}`,
];
for (const id of mine) {
  const at = all.findIndex((p) => p.id === id);
  const p = all[at];
  out.push('', `## ${label(p)}`, '', `앞 절: ${label(all[at - 1])} · 뒤 절: ${label(all[at + 1])}`, '', '**다룰 것(출제기준)**');
  for (const c of p.covers) {
    const [title, detail] = items.get(c);
    const shared = all.filter((q) => q !== p && q.covers.includes(c)).map((q) => q.id);
    out.push(`- ${c} ${title} — ${detail}${shared.length ? ` (이 항목은 ${shared.join(', ')}절과 나누어 다룬다)` : ''}`);
  }
  const note = notes.get(`${subject}/${id}`);
  if (note) out.push('', '**이 절의 몫**', note);
  out.push('', '**그림**', ...p.figs.map(([kind, what]) => `- ${kind}: ${what}`));
  if (p.cards.length) out.push('', '**이어지는 요점 카드**', ...p.cards.map((c) => `- \`${c}\` ${concepts.find((x) => x.id === c).title}`));
  if (p.quiz.length) out.push('', '**이어지는 문제**', ...p.quiz.map((q) => `- \`${q}\` ${questions.find((x) => x.id === q).stem}`));
}
console.log(out.join('\n'));
