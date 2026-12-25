import type { ReactNode } from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { dotProblems, edgeProblems, lineProblems, textProblems, textWidth } from './textBoxes';

/** "전압" 글자(x 10–34, y 11–22)가 하나 있는 그림에 body 를 더한 것. 선은 따로 정하지 않으면 1px */
const draw = (body: ReactNode) => render(<svg viewBox="0 0 100 50"><text x={10} y={20}>전압</text><g stroke="red">{body}</g></svg>).container.querySelector('svg')!;
/** x 부터 너비 50 만 보이는 가로선. 양 끝은 그 밖에 있다 */
const clipped = (x: number) => <><clipPath id="half"><rect x={x} y={0} width={50} height={50} /></clipPath><path clipPath="url(#half)" d="M-5 16 H95" /></>;

describe('글자 자리 검사가 잡는 것', () => {
  it('겹친 글자와 화면 밖 글자', () => {
    expect(textProblems(draw(<><text x={14} y={22}>전류</text><text x={95} y={40}>화면 밖 글자</text></>)))
      .toEqual(['겹침: 전압 ↔ 전류', '화면 밖: 화면 밖 글자']);
  });

  it.each<[string, ReactNode, ReactNode]>([
    ['선', <line x1={0} y1={16} x2={90} y2={16} />, <line x1={0} y1={30} x2={90} y2={30} />],
    ['path', <path d="M0 30 H20 V0" />, <path d="M0 30 H60 V0" />],
    ['꺾은선', <polyline points="0,0 20,16 40,50" />, <polyline points="0,40 20,30 60,30" />],
    ['잘린 path', clipped(0), clipped(50)],
    ['원', <circle cx={40} cy={16} r={12} />, <circle cx={22} cy={16} r={20} />],
    ['호', <path d="M40 4 A12 12 0 0 0 40 28" />, <path d="M40 4 A12 12 0 0 1 40 28" />],
    ['잇달아 그린 상대 호', <path d="M10 30 a10 14 0 0 1 20 0" />, <path d="M10 30 a10 14 0 0 0 20 0" />],
    ['굽은 선', <path d="M0 40 Q22 -10 44 40" />, <path d="M0 40 Q22 20 44 40" />],
    ['상자', <rect x={20} y={0} width={30} height={40} />, <rect x={5} y={5} width={40} height={25} />],
    ['다각형', <polygon points="0,40 20,14 50,40" />, <polygon points="0,40 20,26 50,40" />],
    ['돌려서 옮긴 선', <g transform="translate(20 0) rotate(90)"><path d="M0 0 L40 0" /></g>, <g transform="translate(40 0) rotate(90)"><path d="M0 0 L40 0" /></g>],
    ['굵은 선', <path d="M0 25 H60" strokeWidth={9} />, <path d="M0 25 H60" />],
    ['선 색', <path d="M0 16 H60" stroke="blue" />, <path d="M0 16 H60" stroke="none" />],
  ])('%s: 글자를 지나면 잡고, 비켜 있거나 보이지 않으면 넘어간다', (_, hit, clear) => {
    expect(lineProblems(draw(hit))).toEqual(['선이 지나감: 전압']);
    expect(lineProblems(draw(clear))).toEqual([]);
  });

  it('모르는 path 명령은 넘어가지 않고 알린다', () => {
    expect(() => lineProblems(draw(<path d="M0 0 S10 10 20 20" />))).toThrow('모르는 path 명령');
  });

  it('글자를 덮은 점은 잡고, 비켜 있거나 속이 빈 원은 넘어간다', () => {
    // 칠한 도형 위에 일부러 쓴 같은 글자가 있어도, 가려진 쪽은 잡는다
    expect(dotProblems(draw(<><circle cx={20} cy={16} r={5} fill="red" /><text className="on-fill" x={60} y={40}>전압</text></>))).toEqual(['점이 가림: 전압']);
    expect(dotProblems(draw(<><circle cx={60} cy={16} r={5} fill="red" /><circle cx={20} cy={16} r={5} fill="none" /></>))).toEqual([]);
  });

  it('그림 밖으로 나가 잘리는 도형은 잡고, 테두리에서 끝나거나 일부러 자른 것은 넘어간다', () => {
    expect(edgeProblems(draw(<><circle cx={95} cy={20} r={8} fill="none" /><path d="M5 40 V58" /><rect x={-9} y={5} width={8} height={8} fill="blue" stroke="none" /></>)))
      .toEqual(['circle red', 'path red', 'rect blue'].map((x) => `그림 밖으로 나가 잘린다: ${x}`));
    expect(edgeProblems(draw(<><path d="M0 40 H100" strokeWidth={6} />{clipped(0)}<path d="M-20 5 H60" stroke="none" fill="none" /><path d="M-20 5 H160" stroke="var(--line)" fill="none" /></>))).toEqual([]);
  });

  it.each([
    ['지름 2.6 mm 이상', 8.13], ['60 kV 초과 접지식', 8.3], ['한 상 2,000 V → 선간 √3 × 2,000 = 3,464 V', 19.97], ['GM = 20 dB', 5.66],
  ])('"%s" 의 폭은 브라우저에서 잰 %sem 보다 조금 넓게 잡는다', (text, em) => {
    expect(textWidth(text, 1)).toBeGreaterThanOrEqual(em);
    expect(textWidth(text, 1)).toBeLessThan(em * 1.06);
  });
});
