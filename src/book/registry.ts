import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { allPages } from './outline';

/**
 * 기본서의 글과 그림은 장마다 폴더 하나에 모은다: <과목>/<장>/<장>-<절>.md, <과목>/<장>/<그림 이름>.tsx
 * 파일을 넣기만 하면 목차와 화면이 찾아 쓴다.
 */
const TEXT = import.meta.glob<string>('./*/*/*.md', { query: '?raw', import: 'default' });
const FIG = import.meta.glob<{ default: ComponentType }>('./*/*/*.tsx');

/** 'mc/5-1' → './mc/5/5-1.md' */
const textPath = (id: string) => { const [s, p] = id.split('/'); return `./${s}/${p.split('-')[0]}/${p}.md`; };
export const hasPage = (id: string) => textPath(id) in TEXT;
export const writtenPages = allPages.filter((p) => hasPage(p.id));

const texts = new Map<string, string>();
/** 이미 받은 글. 뒤로 돌아온 화면을 곧바로 그려야 브라우저가 보던 자리를 되살린다 */
export const readyPage = (id: string): string | undefined => texts.get(id);
export async function loadPage(id: string): Promise<string> {
  const text = texts.get(id) ?? await TEXT[textPath(id)]();
  texts.set(id, text);
  return text;
}

const made = new Map<string, LazyExoticComponent<ComponentType>>();
/** 본문의 ::fig 이름. 같은 장의 그림은 이름만, 다른 장의 그림은 '과목/장/이름'으로 적는다 */
export function figure(pageId: string, name: string): LazyExoticComponent<ComponentType> | null {
  const [s, p] = pageId.split('/');
  const path = name.includes('/') ? `./${name}.tsx` : `./${s}/${p.split('-')[0]}/${name}.tsx`;
  const load = FIG[path];
  if (!load) return null;
  let c = made.get(path);
  // 받지 못한 그림은 잊어서, 다시 열 때 새로 받는다
  if (!c) { c = lazy(() => load().catch((e: unknown) => { made.delete(path); throw e; })); made.set(path, c); }
  return c;
}
