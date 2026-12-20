import { DAY } from './progress';

const midnight = (t: number) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };

export function daysUntil(dateStr: string, now: number): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.round((new Date(y, m - 1, d).getTime() - midnight(now)) / DAY);
}
export function formatDday(n: number): string {
  return n > 0 ? `D-${n}` : n === 0 ? 'D-DAY' : `D+${-n}`;
}
export function formatDue(dueAt: number, now: number): string {
  if (dueAt <= now) return '오늘 복습';
  return `${Math.max(1, Math.ceil((dueAt - now) / DAY))}일 후`;
}
