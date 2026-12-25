import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Blocks } from '../Blocks';
import { parsePage, passages } from '../parse';

const of = (body: string) => parsePage(`# 제목\n\n${body}`).blocks;

describe('기본서 글 읽기', () => {
  it('제목, 소제목, 문단, 목록, 표, 식', () => {
    expect(parsePage('\r\n# 회전 자계\r\n\r\n첫 줄\r\n이어진 줄\r\n').title).toBe('회전 자계');
    expect(of('첫 줄\n이어진 줄\n\n## 소제목\n### 작은 제목')).toEqual([
      { k: 'p', text: '첫 줄 이어진 줄' }, { k: 'h2', text: '소제목' }, { k: 'h3', text: '작은 제목' },
    ]);
    expect(of('- 하나\n- 둘\n  이어짐\n1. 가\n2. 나')).toEqual([{ k: 'ul', items: ['하나', '둘 이어짐'] }, { k: 'ol', items: ['가', '나'] }]);
    expect(of('| 가 | 나 |\n|---|---|\n| $\\|x\\|$ | 2 |')).toEqual([{ k: 'table', head: ['가', '나'], rows: [['$|x|$', '2']] }]);
    expect(of('$$ a = b $$\n$$\nc\n$$')).toEqual([{ k: 'tex', tex: 'a = b' }, { k: 'tex', tex: 'c' }]);
  });

  it('기본서 그림과 앱에 있던 도해', () => {
    const [fig, viz] = of('::fig rotor\n::viz Equivalent {"kind":"T"} 등가회로');
    expect(fig).toEqual({ k: 'fig', fig: { name: 'rotor' } });
    expect(viz).toMatchObject({ k: 'fig', fig: { viz: { type: 'Equivalent', props: { kind: 'T' }, title: '등가회로' } } });
  });

  it('예제는 --- 아래가 풀이이고, 검산 줄은 화면에 내지 않는다', () => {
    const [b] = of(':::예제 1\n물음\n---\n풀이\n\n@check 2*3 = 6\n:::');
    expect(b).toMatchObject({ k: 'box', kind: '예제', title: '1', body: [{ k: 'p', text: '물음' }], answer: [{ k: 'p', text: '풀이' }], checks: [{ expr: '2*3', want: '6' }] });
  });

  it('모르는 상자와 닫지 않은 상자는 알린다', () => {
    expect(() => of(':::참고\n글\n:::')).toThrow('모르는 상자: 참고');
    expect(() => of(':::정의 전계\n글')).toThrow('닫지 않은 상자: 정의 전계');
  });

  it.each([
    ['상자 안의 그림', ':::왜 그럴까\n글\n\n::fig rotor\n:::'], ['상자 안의 상자', ':::왜 그럴까\n:::정의 가\n글\n:::\n:::'],
    ['상자 밖의 @check', '글\n@check 1+1 = 2'], ['들여 쓴 @check', ':::예제 1\n- 하나\n  @check 1+1 = 2\n:::'], ['값이 없는 @check', ':::예제 1\n@check 1+1\n:::'],
    ['모르는 @', ':::예제 1\n@chek 1+1 = 2\n:::'], ['모르는 ::', '::figure rotor'],
    ['소제목의 식', '## 전계 $E$'], ['소제목의 굵은 글씨', '## **전계**'], ['상자 제목의 식', ':::정의 $E$\n글\n:::'],
    ['깊은 제목', '#### 제목'], ['별표 목록', '* 하나'], ['인용', '> 말'], ['코드', '```\n글\n```'], ['가로줄', '글\n\n---\n\n글'], ['붙여 쓴 목록', '-하나'], ['겹친 목록', '- 하나\n  - 둘'],
    ['글 가운데의 모르는 줄', '글\n> 말'], ['칸이 빠진 표', '| 가 | 나 |\n|---|---|\n| 하나 |'], ['둘째 줄이 없는 표', '| 가 | 나 |\n| 하나 | 둘 |'],
    ['닫지 않은 식', '$$ a = b\n\n글'], ['식 뒤에 붙은 글', '$$ a = b $$ 이다'],
  ])('%s: 넘기지 않고 알린다', (_, body) => { expect(() => of(body)).toThrow(); });
  it('비슷하지만 맞는 글은 그대로 읽는다', () => {
    expect(of('**굵게** 시작한 글\n1.5배다\n\n−3 V다')).toEqual([{ k: 'p', text: '**굵게** 시작한 글 1.5배다' }, { k: 'p', text: '−3 V다' }]);
  });

  it('소제목마다 묶고, 한 소제목에 그림이 둘이면 둘째 그림에서 다시 묶는다', () => {
    const list = passages(of('머리말\n\n## 가\n글1\n\n::fig a\n\n글2\n\n::fig b\n\n글3\n\n## 나\n글4'));
    expect(list.map((s) => [s.id, s.fig?.name, s.before.length, s.after.length])).toEqual([['s0', undefined, 1, 0], ['s1', 'a', 2, 1], ['s1b', 'b', 0, 1], ['s2', undefined, 2, 0]]);
  });
});

describe('기본서 글 그리기', () => {
  const show = (body: string) => render(<MemoryRouter><Blocks list={of(body)} /></MemoryRouter>);

  it('굵은 글씨, 수식, 요점 카드로 가는 링크', () => {
    const { container } = show('**굵게** $x^2$ [가우스](c:em-gauss)');
    expect(container.querySelector('strong')).toHaveTextContent('굵게');
    expect(container.querySelector('.katex')).not.toBeNull();
    expect(screen.getByRole('link', { name: '가우스' })).toHaveAttribute('href', '/concepts/em-gauss');
  });
  it('쓴 절은 링크로, 아직 쓰지 않은 절은 글자로만 보인다', () => {
    show('[유도전동기](p:mc/5-1)와 [없는 절](p:mc/99-9)');
    expect(screen.getByRole('link', { name: '유도전동기' })).toHaveAttribute('href', '/book/mc/5-1');
    expect(screen.queryByRole('link', { name: '없는 절' })).toBeNull();
    expect(screen.getByText(/없는 절/)).toBeInTheDocument();
  });
  it('예제의 풀이와 유도는 접혀 있다', () => {
    const { container } = show(':::예제 1\n물음\n---\n답은 6\n:::\n\n:::유도 식\n과정\n:::');
    const [answer, derive] = container.querySelectorAll('details');
    expect(answer.open || derive.open).toBe(false);
    expect(answer).toHaveTextContent('답은 6');
    expect(derive).toHaveTextContent('식으로 확인하기: 식');
  });
});
