// public/icon.svg 로 홈 화면 아이콘(웹)과 안드로이드 아이콘 PNG 를 만든다. 실행: npm run icons
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const BRAND = '#1d2bd8';
const svg = readFileSync('public/icon.svg', 'utf8');
const render = (source, size) => sharp(Buffer.from(source), { density: (72 * size) / 64 }).resize(size, size).png();

mkdirSync('public/icons', { recursive: true });
for (const size of [192, 512]) await render(svg, size).toFile(`public/icons/icon-${size}.png`);

// maskable: 원형으로 잘려도 그림이 남도록 80% 크기로 가운데에 두고 배경을 채운다.
await sharp({ create: { width: 512, height: 512, channels: 4, background: BRAND } })
  .composite([{ input: await render(svg, 410).toBuffer(), gravity: 'centre' }])
  .png()
  .toFile('public/icons/maskable-512.png');

const RES = 'android/app/src/main/res';
if (existsSync(RES)) {
  const bolt = svg.match(/<path d="([^"]+)"/)[1];
  // 번개(x 16~52, y 6~58)를 캔버스 가운데에 높이 46%로 둔다. 적응형 아이콘은 가운데 원만 남기고 잘린다.
  const scale = (64 * 0.46) / 52;
  const foreground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path transform="translate(32 32) scale(${scale}) translate(-34 -32)" d="${bolt}" fill="#ffd43b"/></svg>`;
  const round = svg.replace(/<rect [^>]*\/>/, `<circle cx="32" cy="32" r="32" fill="${BRAND}"/>`).replace('<path ', '<path transform="translate(32 32) scale(.8) translate(-34 -32)" ');
  for (const [density, size, canvas] of [['mdpi', 48, 108], ['hdpi', 72, 162], ['xhdpi', 96, 216], ['xxhdpi', 144, 324], ['xxxhdpi', 192, 432]]) {
    await render(svg, size).toFile(`${RES}/mipmap-${density}/ic_launcher.png`);
    await render(round, size).toFile(`${RES}/mipmap-${density}/ic_launcher_round.png`);
    await render(foreground, canvas).toFile(`${RES}/mipmap-${density}/ic_launcher_foreground.png`);
  }
}
