import { MOCK_HISTORY_LIMIT, type MockResult, type Progress, type QuestionRecord } from './progress';

function mergeRecord(a: QuestionRecord, b: QuestionRecord): QuestionRecord {
  const base = b.lastAt > a.lastAt ? b : a;
  const bm = (b.bookmarkAt ?? 0) > (a.bookmarkAt ?? 0) ? b : a;
  const out: QuestionRecord = { ...base };
  delete out.bookmarked;
  delete out.bookmarkAt;
  if (bm.bookmarked !== undefined) out.bookmarked = bm.bookmarked;
  if (bm.bookmarkAt !== undefined) out.bookmarkAt = bm.bookmarkAt;
  return out;
}

/** 기록에서 이 판이 아는 필드와 모르는 필드(뒤에 나온 판이 적은 것)를 가른다 */
export function fieldsOf<T extends object>(names: (keyof T & string)[]) {
  const known = new Set<string>(names);
  const pick = (v: T, want: boolean) => Object.fromEntries(Object.entries(v).filter(([k]) => known.has(k) === want));
  return { known: (v: T) => pick(v, true) as T, unknown: (v: T) => pick(v, false) };
}
const fields = fieldsOf<Progress>(['version', 'records', 'mockHistory', 'examDate', 'examDateAt', 'lastConceptId', 'lastConceptAt', 'updatedAt']);

/**
 * 두 기록을 합친다. 모르는 필드도 버리지 않고 옮긴다.
 * 양쪽의 모르는 필드가 다르면 무엇이 새것인지 알 수 없으므로 theirs(이 창의 바깥에서 온 쪽)를 따른다.
 */
export function mergeProgress(a: Progress, b: Progress, theirs = a): Progress {
  const records: Record<string, QuestionRecord> = { ...a.records };
  for (const [id, rb] of Object.entries(b.records)) records[id] = records[id] ? mergeRecord(records[id], rb) : rb;

  const byId = new Map<string, MockResult>();
  for (const m of [...a.mockHistory, ...b.mockHistory]) if (!byId.has(m.id)) byId.set(m.id, m);
  const mockHistory = [...byId.values()].sort((x, y) => y.at - x.at).slice(0, MOCK_HISTORY_LIMIT);

  const out: Progress = { ...fields.unknown(a), ...fields.unknown(b), ...fields.unknown(theirs), version: 1, records, mockHistory, updatedAt: Math.max(a.updatedAt, b.updatedAt) };
  const exam = (b.examDateAt ?? 0) > (a.examDateAt ?? 0) ? b : a;
  if (exam.examDateAt !== undefined) { out.examDateAt = exam.examDateAt; if (exam.examDate) out.examDate = exam.examDate; }
  const last = (b.lastConceptAt ?? 0) > (a.lastConceptAt ?? 0) ? b : a;
  if (last.lastConceptAt !== undefined) { out.lastConceptAt = last.lastConceptAt; if (last.lastConceptId) out.lastConceptId = last.lastConceptId; }
  return out;
}

export function stableStringify(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? 'null' : stableStringify(x))).join(',')}]`;
  const entries = Object.entries(v as Record<string, unknown>)
    .filter(([, x]) => x !== undefined)
    .sort(([k1], [k2]) => (k1 < k2 ? -1 : k1 > k2 ? 1 : 0));
  return `{${entries.map(([k, x]) => `${JSON.stringify(k)}:${stableStringify(x)}`).join(',')}}`;
}

export function sameProgress(a: Progress, b: Progress): boolean {
  return stableStringify({ ...a, updatedAt: 0 }) === stableStringify({ ...b, updatedAt: 0 });
}

/**
 * 이 판이 아는 것만 견준다. 서버에 쓸지는 이것으로 정한다. 모르는 필드를 버리는 예전 판과 문서를 함께 쓸 때,
 * 모르는 필드가 빠졌다고 다시 쓰면 두 판이 끝없이 번갈아 쓴다. 빠진 필드는 다음에 쓸 일이 있을 때 함께 간다.
 */
export const sameKnown = (a: Progress, b: Progress) => sameProgress(fields.known(a), fields.known(b));
