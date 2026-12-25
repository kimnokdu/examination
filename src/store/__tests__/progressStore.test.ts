import { describe, it, expect, vi } from 'vitest';
import { createProgressStore } from '../progressStore';
import { getStorage, STORAGE_KEY } from '../localBackend';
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
    expect(s.getState().progress.examDateAt).toBeGreaterThan(T);
  });
  it('기본서에서 연 절과 읽은 표시를 남기고, 표시는 지울 수 있다', () => {
    const s = mk();
    s.getState().setLastPage('mc/5-1');
    s.getState().markRead('mc/5-1', true);
    expect(s.getState().book).toMatchObject({ lastPageId: 'mc/5-1', lastPageAt: T, read: { 'mc/5-1': { on: true, at: T } } });
    s.getState().markRead('mc/5-1', false);
    s.getState().markRead('mc/5-2', true);
    expect(s.getState().book.read).toEqual({ 'mc/5-1': { on: false, at: T + 1 }, 'mc/5-2': { on: true, at: T } });
    expect(mk().getState().book).toEqual(s.getState().book);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull(); // 학습 기록과 섞이지 않는다
  });
  it('기기 시계가 뒤로 가도 새로 바꾼 것이 앞선 것보다 늦은 시각을 갖는다', () => {
    let t = T;
    const s = createProgressStore({ storage: localStorage, now: () => t });
    const all = () => {
      s.getState().answer('q', false);
      s.getState().toggleBookmark('q');
      s.getState().setExamDate('2027-03-01');
      s.getState().setLastConcept('c');
      s.getState().setLastPage('p');
      s.getState().markRead('p', true);
      const { records: { q }, examDateAt, lastConceptAt } = s.getState().progress;
      const { lastPageAt, read } = s.getState().book;
      return [q.lastAt, q.bookmarkAt!, examDateAt!, lastConceptAt!, lastPageAt!, read.p.at];
    };
    expect(new Set(all())).toEqual(new Set([T]));
    t = T - DAY;
    expect(new Set(all())).toEqual(new Set([T + 1]));
    expect(s.getState().progress.records.q.review!.dueAt).toBe(T); // 복습할 때는 지금 시계로 하루 뒤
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

  it('저장에 실패하면 unsaved, 다음 저장이 되면 local 로 돌아온다', () => {
    const s = mk();
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('가득 참', 'QuotaExceededError'); });
    s.getState().answer('q1', true);
    expect(s.getState().syncStatus).toBe('unsaved');
    s.getState().setSyncStatus('local'); // 동기화를 쓸 수 없다고 알려 와도 저장 안 된 것은 그대로 보인다
    expect(s.getState().syncStatus).toBe('unsaved');
    full.mockRestore();
    s.getState().answer('q2', true);
    expect(s.getState().syncStatus).toBe('local');
    expect(Object.keys(JSON.parse(localStorage.getItem(STORAGE_KEY)!).records)).toEqual(['q1', 'q2']);
  });

  it('읽은 표시를 저장하지 못했으면 학습 기록을 저장할 때 다시 해 본다', () => {
    const s = mk();
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('가득 참', 'QuotaExceededError'); });
    s.getState().markRead('mc/5-1', true);
    expect(s.getState().syncStatus).toBe('unsaved');
    full.mockRestore();
    s.getState().answer('q1', true);
    expect(s.getState().syncStatus).toBe('local');
    expect(mk().getState().book.read['mc/5-1'].on).toBe(true);
  });

  it('저장 공간이 가득 차도 저장해 둔 기록은 보이고, 저장 안 됨을 알린다', () => {
    mk().getState().answer('q1', true);
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('가득 참', 'QuotaExceededError'); });
    const s = createProgressStore({ storage: getStorage(), now: () => T });
    expect(Object.keys(s.getState().progress.records)).toEqual(['q1']);
    expect(s.getState().syncStatus).toBe('unsaved');
    full.mockRestore();
  });

  it('읽지 못한 원본을 보관하지도 못했으면, 학습 기록을 쓰기 전에는 덮지 않는다', () => {
    localStorage.setItem(STORAGE_KEY, '{깨진 기록');
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('가득 참', 'QuotaExceededError'); });
    const s = mk();
    full.mockRestore();
    s.getState().setLastPage('mc/5-1');
    s.getState().markRead('mc/5-1', true);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{깨진 기록');
    expect(s.getState().syncStatus).toBe('local');
    expect(mk().getState().book.read['mc/5-1'].on).toBe(true);
  });

  it('동기화가 되고 있으면 기기 저장에 실패해도 synced 를 유지한다', () => {
    const s = createProgressStore({ storage: null, now: () => T });
    s.getState().setSyncStatus('synced');
    s.getState().answer('q1', true);
    expect(s.getState().syncStatus).toBe('synced');
  });
});
