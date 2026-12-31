import { useLayoutEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import TabBar from './TabBar';
import TextSize from './TextSize';
import SyncBadge from './SyncBadge';

export default function AppShell() {
  const { key, state } = useLocation();
  const type = useNavigationType();
  // 새 화면은 맨 위에서 시작한다. 뒤로 가기(POP)는 브라우저가 보던 자리로 되돌리고, 그림을 크게 볼 때(stay)는 그대로 둔다.
  const stay = (state as { stay?: boolean } | null)?.stay;
  useLayoutEffect(() => { if (type !== 'POP' && !stay) window.scrollTo(0, 0); }, [key, type, stay]);
  return (
    <div className="app">
      <header className="app-header">
        <span className="app-title">⚡ 전기기사 필기 도해노트</span>
        <SyncBadge />
        <TextSize />
      </header>
      <main className="app-main"><Outlet /></main>
      <TabBar />
    </div>
  );
}
