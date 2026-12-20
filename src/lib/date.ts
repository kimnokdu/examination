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
export function formatDue(dueAt: number, now: number): string {
  if (dueAt <= now) return '오늘 복습';
  return `${Math.max(1, Math.ceil((dueAt - now) / DAY))}일 후`;
}
