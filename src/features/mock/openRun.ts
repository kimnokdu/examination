import { getQuestion } from '../../content';
import { loadMockRun, type MockRun } from '../../lib/mockRun';
import { progressStore } from '../../store/progressStore';

export const examId = (startedAt: number) => `mock-${startedAt}`;

/** 이미 채점해서 기록에 있는 시험인가 */
export const recorded = (startedAt: number) => progressStore.getState().progress.mockHistory.some((m) => m.id === examId(startedAt));

/** 이 기기에서 풀던 시험. 채점까지 끝난 시험은 저장소에 남아 있어도 없는 것으로 본다. */
export function openRun(storage: Storage | null): MockRun | null {
  const run = loadMockRun(storage, (id) => getQuestion(id) !== undefined);
  return run && !recorded(run.startedAt) ? run : null;
}
