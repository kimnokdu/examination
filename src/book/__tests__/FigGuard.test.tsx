import { Suspense } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FigGuard } from '../FigGuard';
import { figure } from '../registry';

let online = false;
vi.mock('../em/1/field-zero', () => { if (!online) throw new Error('연결이 끊겼다'); return { default: () => <p>전계가 0인 점</p> }; });
beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); }); // React 가 잡은 오류도 적는다
afterEach(() => { vi.restoreAllMocks(); });

it('그림 하나를 받지 못해도 글은 남고, 다시 열면 새로 받는다', async () => {
  const Fig = () => { const F = figure('em/1-3', 'field-zero')!; return <F />; };
  render(<><p>본문</p><Suspense><FigGuard><Fig /></FigGuard></Suspense></>);
  const again = await screen.findByRole('button', { name: '다시 열기' });
  expect(screen.getByText('본문')).toBeInTheDocument();
  online = true;
  await userEvent.click(again);
  expect(await screen.findByText('전계가 0인 점')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '다시 열기' })).toBeNull();
});
