import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';
import lockText from '../../../package-lock.json?raw';
import notices from '../../notices.txt?raw';

type Entry = { version: string; dependencies?: Record<string, string> };
const lock = (JSON.parse(lockText) as { packages: Record<string, Entry> }).packages;

/** from 에 놓인 꾸러미가 name 을 쓸 때 실제로 읽는 자리. 가까운 node_modules 부터 찾는다 */
function locate(from: string, name: string): string {
  for (let dir = from; ; dir = dir.slice(0, Math.max(dir.lastIndexOf('/node_modules/'), 0))) {
    const path = `${dir && dir + '/'}node_modules/${name}`;
    if (lock[path]) return path;
    if (!dir) throw new Error(`package-lock 에 ${name} 이(가) 없다`);
  }
}

/** package.json 의 dependencies 와 거기 딸린 것 모두를 '이름 버전'으로 */
function shipped(): string[] {
  const seen = new Set<string>();
  const found = new Set<string>();
  const visit = (from: string) => {
    for (const name of Object.keys(lock[from].dependencies ?? {})) {
      const path = locate(from, name);
      if (seen.has(path)) continue;
      seen.add(path);
      found.add(`${name} ${lock[path].version}`);
      visit(path);
    }
  };
  visit('');
  return [...found];
}

describe('공개 소스 안내', () => {
  it('앱에 들어가는 라이브러리가 모두 이름과 버전으로 적혀 있다 (빠지면 npm run notices)', () => {
    const lines = new Set(notices.split('\n'));
    const list = shipped();
    expect(list).toContain(`scheduler ${lock['node_modules/scheduler'].version}`);
    expect(list.filter((line) => !lines.has(line))).toEqual([]);
  });

  it('통계에서 들어가면 안내와 사용 조건의 글이 보인다', async () => {
    const { container } = renderApp('/stats');
    await userEvent.click(screen.getByRole('link', { name: '앱 정보와 공개 소스 안내' }));
    expect(screen.getByRole('heading', { level: 1, name: '앱 정보와 공개 소스 안내' })).toBeInTheDocument();
    expect(screen.getByText(/새로 만들었어요/)).toBeInTheDocument();
    expect(screen.getByText(/2026-01-05 시행.*제2025-227호/)).toBeInTheDocument();
    await screen.findByText(/SIL OPEN FONT LICENSE Version 1\.1/);
    expect(container.querySelector('pre.notices')!.textContent).toBe(notices);
  });
});
