import type { SubjectId } from '../content/types';
import data from './outline.json';

export type FigKind = '3D' | '움직임' | '조작';
/** 기본서의 한 절 */
export interface PageInfo {
  /** '5-1' 꼴 */
  id: string;
  title: string;
  /** 다루는 필기 출제기준 항목('주요항목.세부항목', scope.json) */
  covers: string[];
  /** 만들 그림 */
  figs: [FigKind, string][];
  /** 이어지는 요점 카드와 문제 */
  cards: string[];
  quiz: string[];
}
export interface Chapter { n: number; title: string; pages: PageInfo[] }
export interface BookPart { name: string; chapters: Chapter[] }
/** 목차에서 절이 놓인 자리. id 는 'mc/5-1' 꼴 */
export interface PageAt { id: string; subject: SubjectId; part: BookPart; chapter: Chapter; page: PageInfo }

export const outline = data as unknown as Record<SubjectId, BookPart>;

/** 과목 순서대로 늘어놓은 모든 절 */
export const allPages: PageAt[] = (Object.entries(outline) as [SubjectId, BookPart][]).flatMap(([subject, part]) =>
  part.chapters.flatMap((chapter) => chapter.pages.map((page) => ({ id: `${subject}/${page.id}`, subject, part, chapter, page }))));
const byId = new Map(allPages.map((p) => [p.id, p]));
export const pageInfo = (id: string): PageAt | undefined => byId.get(id);
export const pagesOfCard = (conceptId: string): PageAt[] => allPages.filter((p) => p.page.cards.includes(conceptId));
