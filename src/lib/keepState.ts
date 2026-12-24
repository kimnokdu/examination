/**
 * 화면을 떠났다가 '뒤로' 돌아왔을 때 되살릴 상태.
 * 방문(뒤로 가기 목록의 한 칸)마다 따로 두고, 메모리에만 남겨 앱을 다시 열면 사라진다.
 */
const LIMIT = 10;
const kept = new Map<string, unknown>();

export function keepState(visit: string, state: unknown): void {
  kept.delete(visit); // 다시 넣어 가장 최근 것으로 만든다
  kept.set(visit, state);
  if (kept.size > LIMIT) kept.delete(kept.keys().next().value!);
}

export function keptState<T>(visit: string): T | undefined {
  return kept.get(visit) as T | undefined;
}

/** 되살릴 화면이 하나라도 있는가. 새로고침하면 사라진다. */
export const keepsStates = (): boolean => kept.size > 0;

export function forgetKeptStates(): void {
  kept.clear();
}
