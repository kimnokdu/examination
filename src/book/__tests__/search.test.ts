import { describe, expect, it } from 'vitest';
import type { PageAt } from '../outline';
import { cut, find, look, partsOf } from '../search';

const page = (id: string, title: string) => ({ id, page: { id, title } }) as unknown as PageAt;

describe('기본서에서 찾기', () => {
  it('띄어쓰기와 대소문자를 가리지 않고, 찾은 말의 앞뒤를 보여 준다', () => {
    expect(cut('농형 유도 전동기의 슬립', '유도전동기')).toEqual({ before: '농형 ', match: '유도 전동기', after: '의 슬립' });
    expect(cut('PWM 제어', 'pwm')).toMatchObject({ match: 'PWM' });
    expect(cut('가'.repeat(100) + '슬립', '슬립')!.before).toBe('…' + '가'.repeat(38));
    expect(cut('슬립', ' ')).toBeNull();
  });
  it('이어진 말이 없으면 낱말이 모두 나오는 곳을 찾는다', () => {
    expect(look('도체가 움직이면 회전자에 전류가 흐른다', '회전자 도체')).toMatchObject({ match: '회전자' });
    expect(look('도체가 움직인다', '회전자 도체')).toBeNull();
  });
  it('소제목마다 끊고, 수식과 꾸밈은 걷어 낸다', () => {
    const parts = partsOf('# 제목\n\n머리 **굵게** $x$\n\n## 가\n글 [카드](c:x)\n\n:::예제 1\n물음\n---\n풀이\n:::\n\n## 나\n| 표 | 값 |\n|---|---|\n| 하나 | 둘 |');
    expect(parts.map((p) => [p.head, p.at, p.text.trim()])).toEqual([[undefined, undefined, '머리 굵게 …'], ['가', 's1', '글 카드 1 물음 풀이'], ['나', 's2', '표 값 하나 둘']]);
  });
  it('제목, 소제목, 본문 차례로 보여 주고 본문은 한 절에서 두 곳까지만', () => {
    const body = (n: number) => ({ head: `소제목 ${n}`, at: `s${n}`, text: '슬립이 크다' });
    const hits = find([
      { page: page('mc/1', '손실'), parts: [body(1), body(2), body(3)] },
      { page: page('mc/2', '슬립과 토크'), parts: [{ head: '슬립이란', at: 's1', text: '슬립' }] },
    ], '슬립');
    expect(hits.map((h) => [h.page.id, h.at])).toEqual([['mc/2', undefined], ['mc/2', 's1'], ['mc/1', 's1'], ['mc/1', 's2']]);
  });
});
