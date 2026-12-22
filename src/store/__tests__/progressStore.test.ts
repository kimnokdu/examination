import { describe, it, expect } from 'vitest';
import { createProgressStore } from '../progressStore';
import { STORAGE_KEY } from '../localBackend';
import { DAY } from '../../lib/progress';

const T = 1_700_000_000_000;
const mk = () => createProgressStore({ storage: localStorage, now: () => T });

describe('progressStore', () => {
  it('answer는 기록을 갱신하고 localStorage에 저장', () => {
    const s = mk();
    s.getState().answer('q1', false);
    expect(s.getState().progress.records.q1).toMatchObject({ attempts: 1, review: { stage: 0, dueAt: T + DAY } });
    expect(s.getState().progress.updatedAt).toBe(T);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).records.q1.attempts).toBe(1);
  });
  it('저장된 기록으로 시작', () => {
    mk().getState().answer('q1', true);
    expect(mk().getState().progress.records.q1.correct).toBe(1);
  });
  it('북마크 토글은 시도 수를 늘리지 않는다', () => {
    const s = mk();
    s.getState().toggleBookmark('q2');
    expect(s.getState().progress.records.q2).toMatchObject({ attempts: 0, bookmarked: true, bookmarkAt: T });
    s.getState().toggleBookmark('q2');
    expect(s.getState().progress.records.q2.bookmarked).toBe(false);
  });
  it('시험일 설정·해제는 변경 시각을 남긴다', () => {
    const s = mk();
    s.getState().setExamDate('2027-03-01');
    expect(s.getState().progress).toMatchObject({ examDate: '2027-03-01', examDateAt: T });
    s.getState().setExamDate(undefined);
    expect(s.getState().progress.examDate).toBeUndefined();
    expect(s.getState().progress.examDateAt).toBe(T);
  });
  it('모의고사 기록은 최신순 20개', () => {
    const s = mk();
    for (let i = 0; i < 22; i++) s.getState().addMockResult({ id: `m${i}`, at: i, perSubject: [], average: 0, passed: false, durationSec: 0 });
    const h = s.getState().progress.mockHistory;
    expect(h).toHaveLength(20);
    expect(h[0].id).toBe('m21');
  });
  it('같은 id의 모의고사 결과는 하나만 남긴다', () => {
    const s = mk();
    const r = { id: 'm1', at: 1, perSubject: [], average: 0, passed: false, durationSec: 0 };
    s.getState().addMockResult(r);
    s.getState().addMockResult({ ...r, at: 2, average: 50 });
    expect(s.getState().progress.mockHistory).toEqual([{ ...r, at: 2, average: 50 }]);
  });
  it('저장소가 없으면 unsaved 상태', () => {
    expect(createProgressStore({ storage: null }).getState().syncStatus).toBe('unsaved');
  });
});
