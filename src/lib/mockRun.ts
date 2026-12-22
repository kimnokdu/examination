/** 풀던 모의고사. 이 기기에만 두고(동기화하지 않음) 제출하면 지운다. */
export const MOCK_RUN_KEY = 'jg-mock-run-v1';
export interface MockRun { v: 1; ids: string[]; startedAt: number; index: number; answers: Record<string, number> }

export function saveMockRun(storage: Storage | null, run: MockRun): void {
  try { storage?.setItem(MOCK_RUN_KEY, JSON.stringify(run)); } catch { /* 저장 실패는 무시한다 */ }
}

export function clearMockRun(storage: Storage | null): void {
  try { storage?.removeItem(MOCK_RUN_KEY); } catch { /* 지우지 못해도 계속 */ }
}

function isMockRun(x: unknown, known: (id: string) => boolean): x is MockRun {
  if (typeof x !== 'object' || x === null) return false;
  const { v, ids, startedAt, index, answers } = x as Record<string, unknown>;
  if (v !== 1) return false;
  if (!Array.isArray(ids) || ids.length === 0 || new Set(ids).size !== ids.length) return false;
  if (!ids.every((id) => typeof id === 'string' && known(id))) return false;
  if (typeof startedAt !== 'number' || !Number.isFinite(startedAt) || startedAt <= 0) return false;
  if (typeof index !== 'number' || !Number.isInteger(index) || index < 0 || index >= ids.length) return false;
  if (typeof answers !== 'object' || answers === null || Array.isArray(answers)) return false;
  return Object.entries(answers).every(([id, a]) => ids.includes(id) && [0, 1, 2, 3].includes(a as number));
}

/** 형식이 틀리거나 지금은 없는 문항이 섞여 있으면 지우고 null. */
export function loadMockRun(storage: Storage | null, known: (id: string) => boolean): MockRun | null {
  try {
    const raw = storage?.getItem(MOCK_RUN_KEY);
    if (raw == null) return null;
    let parsed: unknown = null;
    try { parsed = JSON.parse(raw); } catch { /* 아래에서 지운다 */ }
    if (isMockRun(parsed, known)) return parsed;
    clearMockRun(storage);
  } catch { /* 읽을 수 없으면 없는 것으로 본다 */ }
  return null;
}
