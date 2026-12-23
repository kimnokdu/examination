import type { ReactNode } from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { dotProblems, lineProblems, textProblems, textWidth } from './textBoxes';

/** "전압" 글자가 하나 있는 그림에 body 를 더한 것 */
const draw = (body: ReactNode) => render(<svg viewBox="0 0 100 50"><text x={10} y={20}>전압</text>{body}</svg>).container.querySelector('svg')!;
/** 왼쪽 절반만 보이는(또는 오른쪽 절반만) 가로선 */
const clipped = (x: number) => <><clipPath id="half"><rect x={x} y={0} width={50} height={50} /></clipPath><path clipPath="url(#half)" d="M10 16 H40" /></>;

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
  ])('%s: 글자를 지나면 잡고, 비켜 있거나 보이지 않으면 넘어간다', (_, hit, clear) => {
    expect(lineProblems(draw(hit))).toEqual(['선이 지나감: 전압']);
    expect(lineProblems(draw(clear))).toEqual([]);
  });

  it('글자를 덮은 점은 잡고, 비켜 있거나 속이 빈 원은 넘어간다', () => {
    // 칠한 도형 위에 일부러 쓴 같은 글자가 있어도, 가려진 쪽은 잡는다
    expect(dotProblems(draw(<><circle cx={20} cy={16} r={5} fill="red" /><text className="on-fill" x={60} y={40}>전압</text></>))).toEqual(['점이 가림: 전압']);
    expect(dotProblems(draw(<><circle cx={60} cy={16} r={5} fill="red" /><circle cx={20} cy={16} r={5} fill="none" /></>))).toEqual([]);
  });

  it.each([
    ['지름 2.6 mm 이상', 8.13], ['60 kV 초과 접지식', 8.3], ['한 상 2,000 V → 선간 √3 × 2,000 = 3,464 V', 19.97], ['GM = 20 dB', 5.66],
  ])('"%s" 의 폭은 브라우저에서 잰 %sem 보다 조금 넓게 잡는다', (text, em) => {
    expect(textWidth(text, 1)).toBeGreaterThanOrEqual(em);
    expect(textWidth(text, 1)).toBeLessThan(em * 1.06);
  });
});
