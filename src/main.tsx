import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'katex/dist/katex.min.css';
import './theme.css';
import './book.css';
import App from './App';
import { keepsStates } from './lib/keepState';
import { applyTextSize, loadTextSize } from './lib/textSize';
import { ignoreSecondPress } from './lib/secondPress';
import { progressStore } from './store/progressStore';
import { startClaudeSync, type ClaudeLike } from './store/claudeSync';
import { getStorage } from './store/localBackend';
import { followOtherWindows } from './store/otherWindows';
import { canUseServiceWorker, keepRecords, updateHandlers } from './pwa';

startClaudeSync(progressStore, { claude: (window as unknown as { claude?: ClaudeLike }).claude });
followOtherWindows(progressStore, getStorage());
ignoreSecondPress(window);
applyTextSize(loadTextSize(getStorage())); // 처음 그리기 전에

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter><App /></HashRouter>
  </React.StrictMode>,
);

// 웹사이트 빌드에서만 서비스 워커를 등록한다(embed 빌드에는 이 코드가 남지 않는다).
if (import.meta.env.MODE === 'production' && canUseServiceWorker(window, navigator)) {
  keepRecords(window);
  void import('virtual:pwa-register').then(({ registerSW }) => {
    const applyUpdate = registerSW({
      immediate: true,
      ...updateHandlers({
        hash: () => window.location.hash,
        keeping: keepsStates,
        reload: () => window.location.reload(),
        apply: () => void applyUpdate(true),
      }),
    });
  });
}

// 안드로이드 앱에서만 동작한다(웹사이트 빌드에는 이 코드가 남지 않는다).
if (import.meta.env.MODE === 'embed') void import('./native').then((m) => m.setupNativeBack());
