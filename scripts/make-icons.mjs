// public/icon.svg 로 홈 화면 아이콘 PNG 를 만든다. 실행: npm run icons
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const BRAND = '#1d2bd8';
const svg = readFileSync('public/icon.svg');
const render = (size) => sharp(svg, { density: (72 * size) / 64 }).resize(size, size).png();

mkdirSync('public/icons', { recursive: true });
for (const size of [192, 512]) await render(size).toFile(`public/icons/icon-${size}.png`);

// maskable: 원형으로 잘려도 그림이 남도록 80% 크기로 가운데에 두고 배경을 채운다.
const inner = await render(410).toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: BRAND } })
  .composite([{ input: inner, gravity: 'centre' }])
  .png()
  .toFile('public/icons/maskable-512.png');
