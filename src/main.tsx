import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'katex/dist/katex.min.css';
import './theme.css';
import App from './App';
import { progressStore } from './store/progressStore';
import { startClaudeSync, type ClaudeLike } from './store/claudeSync';

startClaudeSync(progressStore, { claude: (window as unknown as { claude?: ClaudeLike }).claude });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter><App /></HashRouter>
  </React.StrictMode>,
);
