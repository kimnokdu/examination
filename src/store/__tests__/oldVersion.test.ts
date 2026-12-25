import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sameProgress } from '../../lib/merge';
import { emptyProgress, isProgressEmpty, parseProgress, type MockResult, type Progress, type QuestionRecord } from '../../lib/progress';
import { startClaudeSync, syncDoc } from '../claudeSync';
import { BOOK_KEY, STORAGE_KEY } from '../localBackend';
import { followOtherWindows } from '../otherWindows';
import { createProgressStore } from '../progressStore';
import { memory, server } from './fakeServer';

/** 기본서가 없던 판(main, 2026-12)의 합치는 함수를 그대로 옮긴 것. 모르는 필드를 버린다 */
function oldMerge(a: Progress, b: Progress): Progress {
  const one = (x: QuestionRecord, y: QuestionRecord): QuestionRecord => {
    const bm = (y.bookmarkAt ?? 0) > (x.bookmarkAt ?? 0) ? y : x;
    const out: QuestionRecord = { ...(y.lastAt > x.lastAt ? y : x) };
    delete out.bookmarked;
    delete out.bookmarkAt;
    if (bm.bookmarked !== undefined) out.bookmarked = bm.bookmarked;
    if (bm.bookmarkAt !== undefined) out.bookmarkAt = bm.bookmarkAt;
    return out;
  };
  const records: Record<string, QuestionRecord> = { ...a.records };
  for (const [id, rb] of Object.entries(b.records)) records[id] = records[id] ? one(records[id], rb) : rb;
  const byId = new Map<string, MockResult>();
  for (const m of [...a.mockHistory, ...b.mockHistory]) if (!byId.has(m.id)) byId.set(m.id, m);
  const mockHistory = [...byId.values()].sort((x, y) => y.at - x.at).slice(0, 20);
  const out: Progress = { version: 1, records, mockHistory, updatedAt: Math.max(a.updatedAt, b.updatedAt) };
  const exam = (b.examDateAt ?? 0) > (a.examDateAt ?? 0) ? b : a;
  if (exam.examDateAt !== undefined) { out.examDateAt = exam.examDateAt; if (exam.examDate) out.examDate = exam.examDate; }
  const last = (b.lastConceptAt ?? 0) > (a.lastConceptAt ?? 0) ? b : a;
  if (last.lastConceptAt !== undefined) { out.lastConceptAt = last.lastConceptAt; if (last.lastConceptId) out.lastConceptId = last.lastConceptId; }
  return out;
}

let clock = 1000;
const now = () => ++clock;
/** 예전 판의 창: 기록 하나를 통째로 저장하고, 합칠 때 oldMerge 를 쓰고, 읽은 표시는 모른다 */
function oldWindow(storage: Storage) {
  const store = createProgressStore({ storage: memory(), now }); // 저장은 아래에서 예전 판처럼 한다
  const saved = () => parseProgress(JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null'));
  store.setState({ progress: saved() ?? emptyProgress() });
  store.subscribe((s, prev) => { if (s.progress !== prev.progress) storage.setItem(STORAGE_KEY, JSON.stringify(s.progress)); });
  const replace = (p: Progress) => store.setState({ progress: p });
  return {
    store,
    answer: (id: string) => store.getState().answer(id, true),
    /** 다시 보이거나 다른 창이 저장했을 때 */
    pull() {
      const merged = oldMerge(store.getState().progress, saved() ?? emptyProgress());
      if (!sameProgress(merged, store.getState().progress)) replace(merged);
    },
    sync: (ref: Parameters<typeof syncDoc>[0]) => syncDoc<Progress>(ref, {
      mine: () => store.getState().progress, replace, onChange: (fn) => store.subscribe((s, prev) => { if (s.progress !== prev.progress) fn(); }),
      empty: emptyProgress, isEmpty: isProgressEmpty, parse: parseProgress, merge: oldMerge, same: sameProgress, sameKnown: sameProgress,
    }, () => {}),
  };
}
const later = (ms: number) => vi.advanceTimersByTimeAsync(ms);

describe('기본서가 없던 판과 함께 쓰기', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { vi.useRealTimers(); });
  const mock: MockResult = { id: 'm1', at: 5, perSubject: [], average: 70, passed: true, durationSec: 60 };

  /** 같은 Claude 문서를 연 예전 판의 기기와 새 판의 기기 */
  const pair = async (srv = server(100)) => {
    const old = oldWindow(memory());
    old.sync(Promise.resolve(srv.device().ref));
    const store = createProgressStore({ storage: memory(), now });
    startClaudeSync(store, { claude: srv.device().claude });
    await later(200);
    return { srv, old, store };
  };

  it('같은 Claude 문서: 읽은 표시가 남고, 두 판이 번갈아 쓰지 않는다', async () => {
    const { srv, old, store } = await pair();
    store.getState().setLastPage('mc/5-1');
    store.getState().markRead('mc/5-1', true);
    store.getState().answer('new', false);
    store.getState().addMockResult(mock);
    await later(3000);
    old.answer('old');
    await later(120_000);
    expect(store.getState().book).toMatchObject({ lastPageId: 'mc/5-1', read: { 'mc/5-1': { on: true } } });
    expect(srv.book.doc!.read['mc/5-1'].on).toBe(true);
    expect([srv.writes, srv.book.writes]).toEqual([2, 1]);
    for (const p of [srv.doc!, old.store.getState().progress, store.getState().progress]) {
      expect(Object.keys(p.records).sort()).toEqual(['new', 'old']);
      expect(p.records.new.review).toBeDefined(); // 오답 복습도 그대로다
      expect(p.mockHistory).toEqual([mock]);
    }
  });

  it('뒤에 나올 판이 적은 모르는 필드가 있어도 번갈아 쓰지 않는다', async () => {
    const srv = server(100);
    void srv.device().ref.set({ ...emptyProgress(1), later: { x: 1 } });
    await later(100);
    const { old, store } = await pair(srv);
    expect(store.getState().progress).toHaveProperty('later');
    old.answer('a'); // 예전 판이 모르는 필드를 지우고 쓴다
    await later(120_000);
    const before = srv.writes;
    store.getState().answer('b', true); // 쓸 일이 생기면 되살려 함께 쓰지만, 예전 판이 다시 지운다. 거기서 멈춘다
    await later(120_000);
    expect(before).toBeLessThanOrEqual(3);
    expect(srv.writes - before).toBeLessThanOrEqual(2);
    expect(srv.records).toEqual(['a', 'b']);
    expect(store.getState().progress).toHaveProperty('later', { x: 1 }); // 이 기기에는 남아 있다
  });

  it('같은 기기의 창: 예전 판이 저장해도 읽은 표시가 남고, 두 창이 서로를 되풀이해 깨우지 않는다', () => {
    const tab = createProgressStore({ storage: localStorage, now });
    const stop = followOtherWindows(tab, localStorage);
    const old = oldWindow(localStorage);
    const put = vi.spyOn(Storage.prototype, 'setItem');
    const tell = () => { old.pull(); for (const key of [STORAGE_KEY, BOOK_KEY]) window.dispatchEvent(new StorageEvent('storage', { key })); };
    tab.getState().markRead('mc/5-1', true);
    tab.getState().answer('new', false);
    for (let i = 0; i < 5; i++) tell();
    old.answer('old');
    for (let i = 0; i < 5; i++) tell();
    stop();
    // 바꾼 것 셋(읽음, 답 둘)과 그것을 받아 적은 둘뿐이다
    expect(put).toHaveBeenCalledTimes(5);
    put.mockRestore();
    // 새 판의 창이 모두 닫힌 뒤에 다시 열어도 그대로다
    const again = createProgressStore({ storage: localStorage, now }).getState();
    expect(again.book.read['mc/5-1'].on).toBe(true);
    expect(Object.keys(again.progress.records).sort()).toEqual(['new', 'old']);
  });
});
