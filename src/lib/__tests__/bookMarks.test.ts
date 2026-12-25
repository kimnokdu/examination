import { describe, expect, it } from 'vitest';
import { emptyBook, isBookEmpty, mergeBook, parseBook, sameBook, sameKnownBook, type BookMarks } from '../bookMarks';

const B = (over: Partial<BookMarks>): BookMarks => ({ ...emptyBook(), ...over });

describe('기본서의 읽은 표시', () => {
  it('읽은 절은 절마다 나중에 바꾼 쪽, 마지막으로 연 절도 나중 쪽', () => {
    const a = B({ read: { x: { on: true, at: 10 }, y: { on: true, at: 10 } }, lastPageId: 'mc/5-1', lastPageAt: 30 });
    const b = B({ read: { x: { on: false, at: 20 }, z: { on: true, at: 5 } }, lastPageId: 'mc/5-2', lastPageAt: 20 });
    for (const m of [mergeBook(a, b), mergeBook(b, a)]) {
      expect(m).toEqual(B({ read: { x: { on: false, at: 20 }, y: { on: true, at: 10 }, z: { on: true, at: 5 } }, lastPageId: 'mc/5-1', lastPageAt: 30 }));
    }
    expect(mergeBook(emptyBook(), emptyBook())).toEqual(emptyBook());
  });
  it('깨진 것만 버린다', () => {
    const good = { on: true, at: 5 };
    const read = { 'mc/5-1': good, 'mc/5-2': null, 'mc/5-3': { on: 'yes', at: 5 }, 'mc/5-4': { on: true }, 'mc/5-5': { on: true, at: Number.NaN } };
    expect(parseBook({ version: 1, read, lastPageId: 'mc/5-1', lastPageAt: 3 })).toEqual(B({ read: { 'mc/5-1': good }, lastPageId: 'mc/5-1', lastPageAt: 3 }));
    expect(parseBook({ version: 1, read: ['mc/5-1'] })).toEqual(emptyBook());
    for (const lastPageId of ['mc', 7, null, '', '../x']) expect(parseBook({ version: 1, read: {}, lastPageId, lastPageAt: 9 })).toEqual(emptyBook());
    expect(parseBook({ version: 1, read: {}, lastPageId: 'mc/5-1', lastPageAt: '9' })).toEqual(emptyBook());
    for (const raw of [null, 'x', [], {}, { version: 2, read: {} }]) expect(parseBook(raw)).toBeNull();
  });
  it('마지막으로 연 절만 있어도 빈 기록이 아니다', () => {
    expect(isBookEmpty(emptyBook())).toBe(true);
    expect(isBookEmpty(B({ lastPageId: 'mc/5-1', lastPageAt: 1 }))).toBe(false);
  });
  it('뒤에 나올 판이 적은 필드를 버리지 않는다', () => {
    const next = parseBook({ version: 1, read: { 'mc/5-1': { on: true, at: 1, note: '메모' } }, later: 1 })!;
    expect(mergeBook(emptyBook(), next)).toMatchObject({ later: 1, read: { 'mc/5-1': { note: '메모' } } });
    expect([sameBook(next, { ...next, later: 2 } as BookMarks), sameKnownBook(next, { ...next, later: 2 } as BookMarks)]).toEqual([false, true]);
  });
});
