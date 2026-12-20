import { Outlet } from 'react-router-dom';
import TabBar from './TabBar';
import SyncBadge from './SyncBadge';

export default function AppShell() {
  return (
    <div className="app">
      <header className="app-header">
        <span className="app-title">⚡ 전기기사 필기 도해노트</span>
        <SyncBadge />
      </header>
      <main className="app-main"><Outlet /></main>
      <TabBar />
    </div>
  );
}
