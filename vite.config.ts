/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/** 기본서는 장마다 묶음 둘(글과 그림, 3D 장면)로 나누고 3D 부품을 따로 묶는다. 나머지는 한 묶음이다 */
function bookChunk(id: string): string | null {
  const file = id.replace(/\\/g, '/');
  const m = /\/src\/book\/(em|pw|mc|cc|kec)\/(\d+)\//.exec(file);
  if (m) return `${file.endsWith('.scene.ts') ? 'scene' : 'book'}-${m[1]}-${m[2]}`;
  if (/\/node_modules\/three\/|\/src\/stage\/(kit|engine|parts)/.test(file)) return 'three';
  if (/\/src\/(book|stage|motion|visuals)\//.test(file)) return 'index';
  return null;
}

// production: 웹사이트(GitHub Pages). 서비스 워커로 오프라인에서도 열린다.
// embed: Claude 아티팩트와 안드로이드 앱에 넣는 빌드. 파일이 이미 함께 들어 있어 서비스 워커를 쓰지 않는다.
export default defineConfig(({ mode }) => ({
  base: './',
  build: {
    outDir: mode === 'embed' ? 'dist-embed' : 'dist',
    chunkSizeWarningLimit: 1200,
    rolldownOptions: { output: { codeSplitting: { includeDependenciesRecursively: false, groups: [{ name: bookChunk }] } } },
  },
  plugins: [
    react(),
    VitePWA({
      disable: mode !== 'production',
      injectRegister: null,
      registerType: 'prompt',
      includeAssets: ['icon.svg'],
      manifest: {
        name: '전기기사 필기 도해노트',
        short_name: '도해노트',
        lang: 'ko',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#1d2bd8',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
    }),
  ],
  test: {
    environment: 'jsdom',
    pool: 'vmThreads', // jsdom 을 파일마다가 아니라 일꾼마다 한 번 만든다(전체 시험이 두 배쯤 빨라진다)
    setupFiles: ['./src/test/setup.ts'],
    testTimeout: 30_000, // 그림을 촘촘히 훑는 시험은 느린 CI 에서 기본값 5초를 넘을 수 있다
    css: { include: /\?raw$/ }, // 스타일시트는 글자로 읽는 시험(?raw)에만 내용을 준다
  },
}));
