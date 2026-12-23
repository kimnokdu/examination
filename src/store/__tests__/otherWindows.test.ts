import { afterEach, describe, it, expect, vi } from 'vitest';
import { STORAGE_KEY } from '../localBackend';
import { followOtherWindows } from '../otherWindows';
import { createProgressStore } from '../progressStore';

let clock = 1_700_000_000_000;
const openWindow = () => createProgressStore({ storage: localStorage, now: () => (clock += 1000) });
const savedIds = () => Object.keys(JSON.parse(localStorage.getItem(STORAGE_KEY)!).records).sort();
/** 한 창이 저장하면 브라우저가 다른 창에 보내는 알림 */
const notify = (key: string) => window.dispatchEvent(new StorageEvent('storage', { key }));
const show = (state: DocumentVisibilityState) => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange'));
};

describe('같은 기기의 다른 창', () => {
  let stop = () => {};
  afterEach(() => { stop(); vi.restoreAllMocks(); });

  it('다른 창이 저장한 기록을 합치고, 그 뒤에 저장해도 지우지 않는다', () => {
    const app = openWindow();
    const tab = openWindow();
    stop = followOtherWindows(app, localStorage);
    tab.getState().answer('q1', true);
    notify(STORAGE_KEY);
    app.getState().answer('q2', false);
    expect(savedIds()).toEqual(['q1', 'q2']);
  });

  it('숨어 있던 창은 다시 보일 때 합친다', () => {
    const app = openWindow();
    const tab = openWindow();
    stop = followOtherWindows(app, localStorage);
    show('hidden');
    tab.getState().answer('q1', true);
    expect(app.getState().progress.records.q1).toBeUndefined();
    show('visible');
    expect(app.getState().progress.records.q1.correct).toBe(1);
  });

  it('바뀐 것이 없거나 다른 키의 알림이면 상태를 그대로 둔다', () => {
    const app = openWindow();
    stop = followOtherWindows(app, localStorage);
    app.getState().answer('q1', true);
    const before = app.getState().progress;
    notify(STORAGE_KEY);
    openWindow().getState().answer('q2', true);
    notify('jg-mock-run-v1');
    expect(app.getState().progress).toBe(before);
  });

  it('저장된 기록이 깨졌거나 저장소가 없으면 이 창의 기록을 지킨다', () => {
    const app = openWindow();
    stop = followOtherWindows(app, localStorage);
    app.getState().answer('q1', true);
    const before = app.getState().progress;
    localStorage.setItem(STORAGE_KEY, '{');
    notify(STORAGE_KEY);
    expect(app.getState().progress).toBe(before);
    expect(savedIds()).toEqual(['q1']); // 깨진 저장본 대신 이 창의 기록을 다시 저장한다
    expect(() => followOtherWindows(app, null)()).not.toThrow();
  });
});
