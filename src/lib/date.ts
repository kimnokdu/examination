import { DAY } from './progress';

const midnight = (t: number) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };

/** 형식이 잘못된 날짜는 null(미설정)로 취급한다. */
export function daysUntil(dateStr: string, now: number): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = new Date(y, m - 1, d);
  if (t.getFullYear() !== y || t.getMonth() !== m - 1 || t.getDate() !== d) return null;
  return Math.round((t.getTime() - midnight(now)) / DAY);
}
export function formatDday(n: number): string {
  return n > 0 ? `D-${n}` : n === 0 ? 'D-DAY' : `D+${-n}`;
}
/** 복습할 날까지 남은 날수(달력 기준). 오늘이지만 아직 때가 안 됐으면 시각을 알려 준다. */
export function formatDue(dueAt: number, now: number): string {
  if (dueAt <= now) return '오늘 복습';
  const days = Math.round((midnight(dueAt) - midnight(now)) / DAY);
  if (days > 0) return `${days}일 후`;
  const d = new Date(dueAt);
  return `오늘 ${[d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':')}부터`;
}
