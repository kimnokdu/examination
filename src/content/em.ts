import type { Concept, Question } from './types';

export const concepts: Concept[] = [
  {
    id: 'em-gauss',
    subject: 'em',
    unit: '정전계',
    title: '쿨롱·가우스 법칙과 전계',
    frequency: 3,
    summary: [
      '두 점전하 사이 힘은 전하량의 곱에 비례하고 거리의 제곱에 반비례한다: $F=\\dfrac{Q_1Q_2}{4\\pi\\varepsilon_0 r^2}$',
      '가우스 법칙: 폐곡면을 지나는 전속은 내부 전하와 같다 $\\oint \\mathbf D\\cdot d\\mathbf S = Q$',
      '도체 내부 전계는 0, 전하는 표면에만 분포하고 내부 전위는 표면 전위와 같다.',
    ],
    formulas: [
      { label: '쿨롱 힘', tex: 'F = 9\\times10^9\\,\\dfrac{Q_1Q_2}{r^2}\\ [\\text{N}]' },
      { label: '점전하 전계', tex: 'E = \\dfrac{Q}{4\\pi\\varepsilon_0 r^2}' },
      { label: '무한 선전하', tex: 'E = \\dfrac{\\lambda}{2\\pi\\varepsilon_0 r}' },
      { label: '무한 평면', tex: 'E = \\dfrac{\\sigma}{2\\varepsilon_0}' },
      { label: '도체 표면', tex: 'E = \\dfrac{\\sigma}{\\varepsilon_0}' },
    ],
    visual: { type: 'electricField', props: { mode: 'pointCharges' } },
    points: ['$\\dfrac{1}{4\\pi\\varepsilon_0}=9\\times10^9$ 를 외워 두면 계산이 빨라진다.', '선전하는 $1/r$, 점전하는 $1/r^2$ 로 감소.'],
    traps: ['무한 평면 $\\sigma/2\\varepsilon_0$ 와 도체 표면 $\\sigma/\\varepsilon_0$ 를 혼동하기 쉽다.'],
  },
];

export const questions: Question[] = [
  {
    id: 'em-q01', subject: 'em', conceptIds: ['em-gauss'], frequency: 3,
    stem: '진공 중에 $Q_1=2\\times10^{-6}$ C, $Q_2=8\\times10^{-6}$ C 의 점전하가 3 m 떨어져 있다. 두 전하 사이에 작용하는 힘은?',
    choices: ['0.016 N', '0.048 N', '0.16 N', '0.0053 N'], answer: 0,
    steps: [
      { text: '쿨롱 법칙 $F=9\\times10^9\\dfrac{Q_1Q_2}{r^2}$ 를 쓴다.', highlight: { focus: ['force'] } },
      { text: '$F=9\\times10^9\\times\\dfrac{2\\times10^{-6}\\times8\\times10^{-6}}{3^2}=0.016$ N' },
    ],
    tip: '$9\\times10^9$ 와 분모 $r^2=9$ 가 약분된다 → $16\\times10^{-12}\\times10^9$.',
  },
  {
    id: 'em-q02', subject: 'em', conceptIds: ['em-gauss'], frequency: 3,
    stem: '진공 중에 선전하밀도 $\\lambda=2\\times10^{-8}$ C/m 인 무한히 긴 직선 전하가 있다. 이 직선에서 1 m 떨어진 점의 전계의 세기는?',
    choices: ['180 V/m', '720 V/m', '360 V/m', '36 V/m'], answer: 2,
    steps: [
      { text: '무한 직선 전하 둘레의 전계는 거리에 반비례한다: $E=\\dfrac{\\lambda}{2\\pi\\varepsilon_0 r}$', highlight: { focus: ['lines'] } },
      { text: '$\\dfrac{1}{4\\pi\\varepsilon_0}=9\\times10^9$ 이므로 $\\dfrac{1}{2\\pi\\varepsilon_0}=2\\times9\\times10^9$ 로 바꿔 쓴다.', highlight: { focus: ['equip'] } },
      { text: '$E=2\\times9\\times10^9\\times\\dfrac{2\\times10^{-8}}{1}=360$ V/m', highlight: { focus: ['force'] } },
    ],
    tip: '선전하는 $2\\times9\\times10^9\\times\\lambda/r$ 로 바로 계산한다. 2배 계수를 빠뜨리면 180 V/m 함정.',
  },
  {
    id: 'em-q03', subject: 'em', conceptIds: ['em-gauss'], frequency: 2,
    stem: '진공 중에 반지름 $a$ 인 도체구가 전하 $Q$ 로 대전되어 있다. 이 도체구 내부의 전계 $E$ 와 전위 $V$ 는?',
    choices: [
      '$E=0,\\ V=0$',
      '$E=0,\\ V=\\dfrac{Q}{4\\pi\\varepsilon_0 a}$',
      '$E=\\dfrac{Q}{4\\pi\\varepsilon_0 a^2},\\ V=0$',
      '$E=\\dfrac{Q}{4\\pi\\varepsilon_0 r^2},\\ V=\\dfrac{Q}{4\\pi\\varepsilon_0 r}$',
    ],
    answer: 1,
    steps: [
      { text: '도체 내부에는 전하가 없고 정전 평형 상태이므로 전계는 0 이다.', highlight: { focus: ['lines'] } },
      { text: '전계가 0 이면 내부 어디서나 전위 차가 없으므로 내부 전위는 일정하다.', highlight: { focus: ['equip'] } },
      { text: '그 값은 표면 전위와 같다: $V=\\dfrac{Q}{4\\pi\\varepsilon_0 a}$ (0 이 아니다).', highlight: { focus: ['force'] } },
    ],
    tip: '도체 내부: 전계는 0, 전위는 0 이 아니라 표면 전위와 같은 일정값.',
  },
];
