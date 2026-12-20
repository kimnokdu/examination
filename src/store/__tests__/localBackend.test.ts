import { describe, it, expect } from 'vitest';
import { loadLocal, saveLocal, STORAGE_KEY } from '../localBackend';
import { emptyProgress } from '../../lib/progress';

describe('localBackend', () => {
  it('저장된 값이 없으면 empty', () => {
    expect(loadLocal(localStorage).status).toBe('empty');
  });
  it('저장 후 그대로 읽는다', () => {
    const p = { ...emptyProgress(5), examDate: '2027-03-01', examDateAt: 5 };
    expect(saveLocal(localStorage, p)).toBe(true);
    expect(loadLocal(localStorage)).toEqual({ progress: p, status: 'ok' });
  });
  it('손상 데이터는 보관 키로 옮기고 빈 기록으로 시작', () => {
    localStorage.setItem(STORAGE_KEY, '{broken');
    const r = loadLocal(localStorage, 123);
    expect(r.status).toBe('corrupt');
    expect(r.progress).toEqual(emptyProgress());
    expect(localStorage.getItem('jg-progress-corrupt-123')).toBe('{broken');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
  it('저장소가 없으면 unavailable, 저장은 false', () => {
    expect(loadLocal(null).status).toBe('unavailable');
    expect(saveLocal(null, emptyProgress())).toBe(false);
  });
  it('setItem 예외는 false', () => {
    const broken = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => {} } as unknown as Storage;
    expect(saveLocal(broken, emptyProgress())).toBe(false);
  });
});
