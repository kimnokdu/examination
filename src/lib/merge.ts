import { MOCK_HISTORY_LIMIT, type MockResult, type Progress, type QuestionRecord, type ReadMark } from './progress';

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

export function mergeProgress(a: Progress, b: Progress): Progress {
  const records: Record<string, QuestionRecord> = { ...a.records };
  for (const [id, rb] of Object.entries(b.records)) records[id] = records[id] ? mergeRecord(records[id], rb) : rb;

  const byId = new Map<string, MockResult>();
  for (const m of [...a.mockHistory, ...b.mockHistory]) if (!byId.has(m.id)) byId.set(m.id, m);
  const mockHistory = [...byId.values()].sort((x, y) => y.at - x.at).slice(0, MOCK_HISTORY_LIMIT);

  const out: Progress = { version: 1, records, mockHistory, updatedAt: Math.max(a.updatedAt, b.updatedAt) };
  const exam = (b.examDateAt ?? 0) > (a.examDateAt ?? 0) ? b : a;
  if (exam.examDateAt !== undefined) { out.examDateAt = exam.examDateAt; if (exam.examDate) out.examDate = exam.examDate; }
  const last = (b.lastConceptAt ?? 0) > (a.lastConceptAt ?? 0) ? b : a;
  if (last.lastConceptAt !== undefined) { out.lastConceptAt = last.lastConceptAt; if (last.lastConceptId) out.lastConceptId = last.lastConceptId; }
  const page = (b.lastPageAt ?? 0) > (a.lastPageAt ?? 0) ? b : a;
  if (page.lastPageAt !== undefined) { out.lastPageAt = page.lastPageAt; if (page.lastPageId) out.lastPageId = page.lastPageId; }
  if (a.read || b.read) {
    const read: Record<string, ReadMark> = { ...a.read };
    for (const [id, m] of Object.entries(b.read ?? {})) if (!read[id] || m.at > read[id].at) read[id] = m;
    out.read = read;
  }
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
