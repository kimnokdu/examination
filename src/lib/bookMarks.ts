import { fieldsOf, stableStringify } from './merge';

/** 기본서의 한 절을 읽었는지와 마지막으로 바꾼 시각 */
export interface ReadMark { on: boolean; at: number }
/**
 * 기본서를 읽은 자리. 학습 기록(Progress)과 다른 키, 다른 문서에 둔다.
 * 기본서가 없던 판은 모르는 필드를 버리고 저장하므로, 한곳에 두면 그 판이 읽은 표시를 지운다.
 */
export interface BookMarks {
  version: 1;
  /** 읽은 절('mc/5-1') */
  read: Record<string, ReadMark>;
  /** 마지막으로 연 절 */
  lastPageId?: string;
  lastPageAt?: number;
}

export const emptyBook = (): BookMarks => ({ version: 1, read: {} });
export const isBookEmpty = (b: BookMarks) => Object.keys(b.read).length === 0 && !b.lastPageId;
export const sameBook = (a: BookMarks, b: BookMarks) => stableStringify(a) === stableStringify(b);
const fields = fieldsOf<BookMarks>(['version', 'read', 'lastPageId', 'lastPageAt']);
/** 서버에 쓸지를 정하는 비교(까닭은 merge.ts 의 sameKnown) */
export const sameKnownBook = (a: BookMarks, b: BookMarks) => sameBook(fields.known(a), fields.known(b));

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const PAGE = /^[a-z]+\/\d+-\d+$/;

/** 깨진 표시만 버리고 나머지는 살린다. 아예 읽을 수 없으면 null */
export function parseBook(raw: unknown): BookMarks | null {
  if (!isObj(raw) || raw.version !== 1) return null;
  const out = { ...raw, ...emptyBook() } as BookMarks;
  delete out.lastPageId;
  delete out.lastPageAt;
  for (const [id, m] of Object.entries(isObj(raw.read) ? raw.read : {})) {
    if (isObj(m) && typeof m.on === 'boolean' && Number.isFinite(m.at)) out.read[id] = m as unknown as ReadMark;
  }
  if (typeof raw.lastPageId === 'string' && PAGE.test(raw.lastPageId) && Number.isFinite(raw.lastPageAt)) {
    out.lastPageId = raw.lastPageId;
    out.lastPageAt = raw.lastPageAt as number;
  }
  return out;
}

/** 절마다 나중에 바꾼 쪽을 따른다. 시각이 같으면 a. theirs 는 mergeProgress 와 같다 */
export function mergeBook(a: BookMarks, b: BookMarks, theirs = a): BookMarks {
  const out: BookMarks = { ...fields.unknown(a), ...fields.unknown(b), ...fields.unknown(theirs), version: 1, read: { ...a.read } };
  for (const [id, m] of Object.entries(b.read)) if (!out.read[id] || m.at > out.read[id].at) out.read[id] = m;
  const last = (b.lastPageAt ?? 0) > (a.lastPageAt ?? 0) ? b : a;
  if (last.lastPageId) { out.lastPageId = last.lastPageId; out.lastPageAt = last.lastPageAt; }
  return out;
}
