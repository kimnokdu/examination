import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadPage, writtenPages } from '../../book/registry';
import { renderApp } from '../../test/renderApp';

/** 받지 못하는 절. 비우면 인터넷이 돌아온 것이다 */
const lost = vi.hoisted(() => new Set<string>());
vi.mock('../../book/registry', async (real) => {
  const it = await real<typeof import('../../book/registry')>();
  return { ...it, readyPage: () => undefined, loadPage: vi.fn(async (id: string) => { if (lost.has(id)) throw new TypeError('Failed to fetch'); return it.loadPage(id); }) };
});
beforeEach(() => { vi.mocked(loadPage).mockClear(); lost.clear(); });

it('받지 않은 장은 안내가 나오고, 다시 불러오면 열린다', async () => {
  lost.add('mc/5-1');
  renderApp('/book/mc/5-1');
  const again = await screen.findByRole('button', { name: '다시 불러오기' });
  expect(screen.getByText(/글을 불러오지 못했어요/)).toBeInTheDocument();
  await userEvent.click(again);
  await screen.findByRole('button', { name: '다시 불러오기' });
  expect(loadPage).toHaveBeenCalledTimes(2);
  lost.clear();
  await userEvent.click(screen.getByRole('button', { name: '다시 불러오기' }));
  expect(await screen.findByRole('button', { name: '읽었어요' })).toBeInTheDocument();
  expect(screen.queryByText(/글을 불러오지 못했어요/)).toBeNull();
});

describe('일부만 받은 채로 찾기', () => {
  const again = () => userEvent.click(screen.getByRole('button', { name: '찾기' }));
  it('하나도 받지 못하면 알리고, 받은 절만으로도 찾고, 같은 말로 다시 찾으면 빠진 절을 새로 받는다', async () => {
    for (const p of writtenPages) lost.add(p.id);
    renderApp('/book/search?q=회전 자계');
    expect(await screen.findByText(/글을 불러오지 못했어요/)).toBeInTheDocument();
    lost.clear(); lost.add('em/1-3');
    await again();
    expect(await screen.findByText(/^절 1개는 불러오지 못해 빼고 찾았어요/)).toBeInTheDocument();
    expect(screen.getByText(/^\d+곳에서 찾았어요/)).toBeInTheDocument();
    lost.clear();
    vi.mocked(loadPage).mockClear();
    await again();
    await vi.waitFor(() => expect(screen.queryByText(/빼고 찾았어요/)).toBeNull());
    expect(vi.mocked(loadPage).mock.calls).toEqual([['em/1-3']]);
  });
});
