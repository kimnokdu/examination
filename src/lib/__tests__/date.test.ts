import { describe, it, expect } from 'vitest';
import { daysUntil, formatDday, formatDue } from '../date';
import { DAY } from '../progress';

const now = new Date(2026, 11, 20, 15, 30).getTime(); // 2026-12-20 15:30 로컬

describe('date', () => {
  it('daysUntil은 로컬 날짜 기준', () => {
    expect(daysUntil('2026-12-20', now)).toBe(0);
    expect(daysUntil('2026-12-21', now)).toBe(1);
    expect(daysUntil('2027-03-01', now)).toBe(71);
    expect(daysUntil('2026-12-18', now)).toBe(-2);
  });
  it('형식이 잘못된 날짜는 미설정(null)으로 취급', () => {
    expect(daysUntil('2099/01/01', now)).toBeNull();
    expect(daysUntil('abc', now)).toBeNull();
    expect(daysUntil('2026-13-45', now)).toBeNull();
  });
  it('formatDday', () => {
    expect(formatDday(10)).toBe('D-10');
    expect(formatDday(0)).toBe('D-DAY');
    expect(formatDday(-3)).toBe('D+3');
  });
  it('formatDue', () => {
    expect(formatDue(now - 1, now)).toBe('오늘 복습');
    expect(formatDue(now + 3 * DAY, now)).toBe('3일 후');
    expect(formatDue(new Date(2026, 11, 21, 0, 5).getTime(), now)).toBe('1일 후');
    expect(formatDue(new Date(2026, 11, 22, 23, 50).getTime(), now)).toBe('2일 후');
  });
  it('오늘 안에 때가 되는 복습은 시각을 알려 준다', () => {
    expect(formatDue(now + 2 * 3600_000, now)).toBe('오늘 17:30부터');
    expect(formatDue(new Date(2026, 11, 20, 9, 5).getTime(), new Date(2026, 11, 20, 8, 0).getTime())).toBe('오늘 09:05부터');
  });
});
