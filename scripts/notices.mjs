// 앱에 함께 들어가는 공개 소스의 사용 조건을 모아 src/notices.txt 를 만든다.
// 라이브러리를 더하거나 버전을 올린 뒤에 돌린다. 실행: npm run notices
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n').trim();
const lock = JSON.parse(read('package-lock.json')).packages;

// package.json 의 dependencies 와 그것들이 쓰는 것
const names = new Set();
const add = (name) => {
  const entry = lock[`node_modules/${name}`];
  if (!entry || names.has(name)) return;
  names.add(name);
  Object.keys(entry.dependencies ?? {}).forEach(add);
};
Object.keys(lock[''].dependencies).forEach(add);
// 빌드할 때 따라 들어가는 것: 인터넷 없이도 열리게 하는 서비스 워커
for (const name of ['workbox-core', 'workbox-precaching', 'workbox-routing', 'workbox-strategies', 'workbox-window', 'vite-plugin-pwa']) names.add(name);

// 사용 조건의 글이 똑같으면 한데 묶는다
const groups = new Map();
for (const name of [...names].sort()) {
  const dir = `node_modules/${name}`;
  const file = readdirSync(dir).find((f) => /^licen[cs]e/i.test(f));
  if (!file) throw new Error(`${name} 에 사용 조건 파일이 없다. 저장소에서 찾아 scripts/licenses 에 넣는다`);
  const text = read(`${dir}/${file}`);
  groups.set(text, [...(groups.get(text) ?? []), `${name} ${lock[dir].version}`]);
}

const font = `KaTeX 글꼴(수식을 적는 글꼴)

Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Names KaTeX_AMS, KaTeX_Caligraphic, KaTeX_Fraktur, KaTeX_Main, KaTeX_Math, KaTeX_SansSerif, KaTeX_Script, KaTeX_Size1, KaTeX_Size2, KaTeX_Size3, KaTeX_Size4, KaTeX_Typewriter.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at: https://openfontlicense.org

${read('scripts/licenses/OFL-1.1.txt')}`;

const android = `안드로이드 앱(APK)에만 들어 있는 것

AndroidX
Copyright The Android Open Source Project
This product includes software developed as part of The Android Open Source Project (http://source.android.com).

Kotlin 표준 라이브러리, kotlinx.coroutines
Copyright JetBrains s.r.o. and Kotlin Programming Language contributors

Apache Cordova
Copyright The Apache Software Foundation
This product includes software developed at The Apache Software Foundation (http://www.apache.org/).

Licensed under the Apache License, Version 2.0.

${read('scripts/licenses/Apache-2.0.txt')}`;

const parts = [...[...groups].map(([text, who]) => `${who.join('\n')}\n\n${text}`), font, android];
writeFileSync('src/notices.txt', `${parts.join(`\n\n${'='.repeat(24)}\n\n`)}\n`);
console.log(`src/notices.txt: 라이브러리 ${names.size}개`);
