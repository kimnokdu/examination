import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'katex/dist/katex.min.css';
import './theme.css';
import App from './App';
import { progressStore } from './store/progressStore';
import { startClaudeSync, type ClaudeLike } from './store/claudeSync';
import { canReloadNow, canUseServiceWorker } from './pwa';

startClaudeSync(progressStore, { claude: (window as unknown as { claude?: ClaudeLike }).claude });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter><App /></HashRouter>
  </React.StrictMode>,
);

// 웹사이트 빌드에서만 서비스 워커를 등록한다(embed 빌드에는 이 코드가 남지 않는다).
if (import.meta.env.MODE === 'production' && canUseServiceWorker(window, navigator)) {
  void import('virtual:pwa-register').then(({ registerSW }) => {
    const applyUpdate = registerSW({
      immediate: true,
      // 문제를 푸는 중이면 미루고, 다음에 앱을 열 때 적용한다.
      onNeedRefresh: () => {
        if (canReloadNow(window.location.hash)) void applyUpdate(true);
      },
    });
  });
}
