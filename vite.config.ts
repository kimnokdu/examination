/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// production: 웹사이트(GitHub Pages). 서비스 워커로 오프라인에서도 열린다.
// embed: Claude 아티팩트와 안드로이드 앱에 넣는 빌드. 파일이 이미 함께 들어 있어 서비스 워커를 쓰지 않는다.
export default defineConfig(({ mode }) => ({
  base: './',
  build: { outDir: mode === 'embed' ? 'dist-embed' : 'dist' },
  plugins: [
    react(),
    VitePWA({
      disable: mode !== 'production',
      injectRegister: null,
      registerType: 'prompt',
      includeAssets: ['icon.svg'],
      manifest: {
        id: './',
        name: '전기기사 필기 도해노트',
        short_name: '도해노트',
        lang: 'ko',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#1d2bd8',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
    }),
  ],
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], css: false },
}));
