import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/', label: '홈', end: true, d: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z' },
  { to: '/subjects', label: '과목', end: false, d: 'M4 4h7v16H4zM13 4h7v16h-7z' },
  { to: '/quiz', label: '문제', end: false, d: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5' },
  { to: '/review', label: '오답노트', end: false, d: 'M12 3a9 9 0 1 0 9 9M12 7v5l3 3M17 3h4v4' },
  { to: '/stats', label: '통계', end: false, d: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
];

export default function TabBar() {
  return (
    <nav aria-label="주 메뉴" className="tabbar">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className="tab">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={t.d} /></svg>
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
