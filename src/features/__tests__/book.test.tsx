import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import App from '../../App';
import { allPages, outline, pageInfo } from '../../book/outline';
import { hasPage } from '../../book/registry';
import { getConcept } from '../../content';
import { progressStore } from '../../store/progressStore';
import { renderApp } from '../../test/renderApp';

let go: (delta: number) => void;
let where: string;
function Route() {
  go = useNavigate();
  const { pathname, search } = useLocation();
  where = pathname + search;
  return null;
}
const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><Route /><App /></MemoryRouter>);
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const follow = (name: string | RegExp) => userEvent.click(screen.getByRole('link', { name }));
const travel = (delta: number) => act(async () => { go(delta); });
const title = () => screen.findByRole('heading', { level: 1 });
const marks = () => progressStore.getState().book;
const scroll = vi.fn();
const into = vi.fn();
const PAGE = pageInfo('mc/5-1')!;

beforeEach(() => { vi.spyOn(window, 'scrollTo').mockImplementation(scroll); Element.prototype.scrollIntoView = into; });
afterEach(() => { vi.restoreAllMocks(); scroll.mockReset(); into.mockReset(); delete (Element.prototype as Partial<Element>).scrollIntoView; });

describe('기본서 목차', () => {
  it('과목 화면에서 기본서와 요점 카드를 고른다', async () => {
    renderApp('/subjects/mc');
    expect(screen.getByRole('button', { name: '요점 카드' })).toHaveAttribute('aria-pressed', 'true');
    await press('기본서');
    const { chapters } = outline.mc;
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(chapters.map((c) => `${c.n}장 ${c.title} 0/${c.pages.length}`));
    expect(screen.getByRole('link', { name: /^5-1/ })).toHaveAttribute('href', '/book/mc/5-1');
  });
  it('고르지 않았으면 마지막에 본 쪽을 편다', () => {
    const { unmount } = renderApp('/subjects/mc', { lastConceptId: 'mc-im', lastConceptAt: 10 }, { lastPageId: 'mc/5-1', lastPageAt: 20 });
    expect(screen.getByRole('button', { name: '기본서' })).toHaveAttribute('aria-pressed', 'true');
    unmount();
    renderApp('/subjects/mc', { lastConceptId: 'mc-im', lastConceptAt: 20 }, { lastPageId: 'mc/5-1', lastPageAt: 10 });
    expect(screen.getByRole('button', { name: '요점 카드' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('읽은 절에 표시가 붙고 장마다 센다', () => {
    renderApp('/subjects/mc?t=book', {}, { read: { 'mc/5-1': { on: true, at: 1 }, 'mc/5-2': { on: false, at: 1 } } });
    expect(within(screen.getByRole('link', { name: /^5-1/ })).getByLabelText('읽음')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^5장/ })).toHaveTextContent(`1/${PAGE.chapter.pages.length}`);
  });
  it('아직 쓰지 않은 절은 준비 중으로 보이고, 주소로 열어도 찾을 수 없다고 한다', () => {
    for (const no of ['mc/5-99', 'mc/99-1', 'zz/1-1', 'mc/x']) {
      const { unmount } = renderApp(`/book/${no}`);
      expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
      unmount();
    }
    const todo = allPages.find((p) => !hasPage(p.id));
    if (!todo) return; // 모두 썼다
    const { unmount } = renderApp(`/subjects/${todo.subject}?t=book`);
    expect(screen.queryByRole('link', { name: new RegExp(`^${todo.page.id}`) })).toBeNull();
    expect(screen.getByText(todo.page.title).closest('li')).toHaveTextContent('준비 중');
    unmount();
    renderApp(`/book/${todo.id}`);
    expect(screen.getByText('페이지를 찾을 수 없어요')).toBeInTheDocument();
  });
});

describe('기본서의 한 절', () => {
  it('글을 펴고, 마지막으로 연 절로 적고, 읽은 표시를 켜고 끈다', async () => {
    renderApp('/book/mc/5-1');
    expect(await title()).toHaveTextContent(`5-1 ${PAGE.page.title}`);
    await userEvent.click(await screen.findByRole('button', { name: '읽었어요' }));
    expect(marks()).toMatchObject({ lastPageId: 'mc/5-1', read: { 'mc/5-1': { on: true } } });
    await press('✓ 읽었어요');
    expect(marks().read['mc/5-1'].on).toBe(false);
  });
  it('차례를 누르면 그 소제목으로 간다', async () => {
    open('/book/mc/5-1');
    const toc = await screen.findByRole('navigation', { name: '이 절의 차례' });
    const items = within(toc).getAllByRole('button');
    await userEvent.click(items[2]);
    expect(into.mock.contexts[0]).toBe(screen.getByRole('heading', { level: 2, name: items[2].textContent! }).closest('section'));
  });
  it('요점 카드와 문제로 이어지고, 요점 카드에서 다시 온다', async () => {
    open('/book/mc/5-1');
    await userEvent.click(await screen.findByRole('link', { name: `이 절의 문제 풀기 (${PAGE.page.quiz.length}문항)` }));
    expect(screen.getByText(`1 / ${PAGE.page.quiz.length}`)).toBeInTheDocument();
    await travel(-1);
    const card = getConcept(PAGE.page.cards[0])!;
    await userEvent.click(screen.getByRole('link', { name: card.title }));
    expect(await title()).toHaveTextContent(card.title);
    await follow(new RegExp(PAGE.page.title));
    expect(where).toBe('/book/mc/5-1');
  });
  it('홈에서 이어서 읽는다', async () => {
    open('/book/mc/5-1');
    await screen.findByRole('button', { name: '읽었어요' });
    await follow('홈');
    expect(screen.getByRole('link', { name: `이어서 읽기: 5-1 ${PAGE.page.title}` })).toHaveAttribute('href', '/book/mc/5-1');
  });
  it('마지막으로 연 절이 없는 절이어도 홈이 열린다', () => {
    for (const lastPageId of ['mc', 'mc/99-9', 'x/1-1']) {
      const { unmount } = renderApp('/', {}, { lastPageId, lastPageAt: 1 });
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('홈');
      expect(screen.queryByText(/이어서 읽기/)).toBeNull();
      unmount();
    }
  });
});

describe('기본서에서 찾기', () => {
  it('찾은 곳을 누르면 그 소제목이 펴진다', async () => {
    open('/subjects/mc?t=book');
    await userEvent.type(screen.getByRole('searchbox', { name: '기본서에서 찾기' }), '회전 자계{Enter}');
    expect(where).toBe(`/book/search?q=${encodeURIComponent('회전 자계')}`);
    await screen.findByText(/^\d+곳에서 찾았어요/);
    const hit = screen.getAllByRole('link').find((a) => /\/book\/mc\/5-1\?at=s\d/.test(a.getAttribute('href')!))!;
    await userEvent.click(hit);
    await screen.findByRole('button', { name: '읽었어요' });
    expect(into).toHaveBeenCalledTimes(1);
    expect((into.mock.contexts[0] as HTMLElement).id).toBe(where.split('at=')[1]);
    // 크게 보기를 여닫아도 읽던 자리에서 튀지 않는다
    for (let i = 0; i < 3; i++) {
      await userEvent.click((await screen.findAllByRole('button', { name: '크게 보기' }))[0]);
      await press('닫기');
    }
    expect(into).toHaveBeenCalledTimes(1);
  });
  it('없는 말은 없다고 한다', async () => {
    open('/book/search?q=없는말이다');
    expect(await screen.findByText("'없는말이다'이(가) 나오는 곳이 없어요")).toBeInTheDocument();
  });
});

describe('그림 크게 보기', () => {
  const full = () => document.querySelector('.bookfig.full');
  it('크게 보기와 닫기는 뒤로 가기 한 칸이고, 글의 자리를 지킨다', async () => {
    open('/book/mc/5-1');
    const [button] = await screen.findAllByRole('button', { name: '크게 보기' });
    scroll.mockClear();
    await userEvent.click(button);
    expect(where).toMatch(/\?big=/);
    expect(full()).not.toBeNull();
    expect(document.documentElement.style.overflow).toBe('hidden');
    await press('닫기');
    expect(where).toBe('/book/mc/5-1');
    expect(full()).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');
    expect(scroll).not.toHaveBeenCalled();
  });
  it('휴대폰의 뒤로 가기와 Esc 로도 닫힌다', async () => {
    open('/book/mc/5-1');
    const [button] = await screen.findAllByRole('button', { name: '크게 보기' });
    await userEvent.click(button);
    await travel(-1);
    expect(full()).toBeNull();
    await userEvent.click(button);
    await userEvent.keyboard('{Escape}');
    expect(full()).toBeNull();
    expect(where).toBe('/book/mc/5-1');
  });
  it('크게 본 주소로 바로 열어도 닫으면 글로 돌아온다', async () => {
    open('/book/mc/5-1');
    const [button] = await screen.findAllByRole('button', { name: '크게 보기' });
    await userEvent.click(button);
    const link = where;
    document.body.innerHTML = '';
    open(link);
    await userEvent.click(await screen.findByRole('button', { name: '닫기' }));
    expect(where).toBe('/book/mc/5-1');
    expect(full()).toBeNull();
  });
});
