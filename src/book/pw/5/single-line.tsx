import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Ground, Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';

type Group = 'all' | 'switch' | 'protect' | 'measure' | 'convert';
const OPTIONS: { value: Group; label: string }[] = [
  { value: 'all', label: '전체' }, { value: 'switch', label: '여닫기' }, { value: 'protect', label: '지키기' }, { value: 'measure', label: '재기' }, { value: 'convert', label: '바꾸기' },
];
const NOTES: Record<Group, string> = {
  all: '위가 전원 쪽이다. 굵은 가로선이 모선이고, 점선은 계전기가 차단기에 보내는 명령이다. 네모와 벌어진 날은 기기의 기호일 뿐, 열려 있다는 뜻이 아니다.',
  switch: '단로기, 차단기, 저압 차단기다. 단로기는 부하 전류를 끊지 못하고, 차단기는 고장 전류까지 끊는다.',
  protect: '피뢰기는 이상전압을, 전력퓨즈는 단락전류를 맡는다. 과전류계전기(OCR)와 지락계전기(GR)는 차단기를 연다.',
  measure: 'MOF와 전력량계(Wh)는 거래용이다. PT는 전압을, CT는 전류를, ZCT는 지락 때의 영상전류를 작게 바꾸어 낸다.',
  convert: '변압기는 전압을 낮춘다. 콘덴서(SC)는 역률을 올리고, 직렬리액터(SR)와 방전코일(DC)이 곁에서 돕는다.',
};

/** 단선결선도의 기기를 하는 일로 묶어 보면 어떤 기기가 어디에 붙는지 알게 된다 */
export default function SingleLine() {
  const [group, setGroup] = useState<Group>('all');
  /** 고른 묶음은 굵게, 나머지는 옅고 가늘게 */
  const look = (...of: Group[]) => (group === 'all' ? { color: 'var(--text)', width: 1.6 } : of.includes(group) ? { color: 'var(--text)', width: 3 } : { color: 'var(--muted)', width: 1 });
  const box = (x: number, y: number, w: number, h: number, l: { color: string; width: number }) => <rect x={x} y={y} width={w} height={h} rx={2} fill="none" stroke={l.color} strokeWidth={l.width} />;
  const ring = (cx: number, cy: number, rx: number, ry: number, l: { color: string; width: number }) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={l.color} strokeWidth={l.width} />;
  const name = (x: number, y: number, text: string, l: { color: string; width: number }, anchor: 'start' | 'middle' | 'end' = 'start') => <Txt x={x} y={y} anchor={anchor} color={l.width < 1.2 ? 'var(--muted)' : 'var(--text)'}>{text}</Txt>;
  const bare = { color: 'var(--muted)', width: 1.4 };
  const [ds, cb, la, pf, mof, pt, ct, zct, ocr, tr, sc, lv] = [
    look('switch'), look('switch', 'protect'), look('protect'), look('protect'), look('measure'), look('measure'), look('measure'), look('measure'), look('protect'), look('convert'), look('convert'), look('switch'),
  ];
  return (
    <FigFrame title="수전설비의 단선결선도(한 예)">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 286" role="img" aria-label="인입에서 분전반까지의 단선결선도">
            <Wire pts={[[150, 6], [150, 16]]} {...bare} />
            {name(158, 14, '인입', bare)}
            {/* 단로기 */}
            <path d="M150 16L150 18M150 34L140 19M150 34L150 62" fill="none" stroke={ds.color} strokeWidth={ds.width} />
            <Nodes at={[[150, 18], [150, 34]]} />
            {name(162, 30, '단로기 DS', ds)}
            {/* 피뢰기 */}
            <Wire pts={[[150, 40], [300, 40], [300, 46]]} {...bare} />
            {box(292, 46, 16, 16, la)}
            <path d="M300 48L300 59M296 55L300 60L304 55" fill="none" stroke={la.color} strokeWidth={la.width} />
            <Ground x={300} y={62} color={la.color} width={la.width} />
            {name(252, 34, '피뢰기 LA', la, 'middle')}
            {/* 계기용 변압변류기와 전력량계 */}
            {box(133, 62, 34, 18, mof)}
            <Txt x={150} y={75} color="var(--text)">MOF</Txt>
            <Wire pts={[[133, 71], [113, 71]]} {...mof} />
            {ring(99, 71, 14, 14, mof)}
            <Txt x={99} y={75} color="var(--text)">Wh</Txt>
            {name(174, 75, '계기용 변압변류기', mof)}
            <Wire pts={[[150, 80], [150, 114]]} {...bare} />
            {/* 전력퓨즈와 계기용 변압기 */}
            <Wire pts={[[150, 100], [126, 100]]} {...bare} />
            {box(106, 95, 20, 10, pf)}
            <Wire pts={[[126, 100], [106, 100]]} {...pf} />
            <Wire pts={[[106, 100], [78, 100]]} {...bare} />
            {ring(70, 100, 8, 8, pt)}
            {ring(60, 100, 8, 8, pt)}
            {name(130, 92, 'PF', pf, 'middle')}
            {name(58, 122, '계기용 변압기 PT', pt, 'middle')}
            {/* 차단기 */}
            {box(142, 114, 16, 16, cb)}
            {name(164, 128, '차단기 CB', cb)}
            <Wire pts={[[150, 130], [150, 188]]} {...bare} />
            {/* 변류기, 영상변류기와 계전기 */}
            {ring(150, 146, 7, 7, ct)}
            {name(138, 150, '변류기 CT', ct, 'end')}
            {ring(150, 168, 14, 5, zct)}
            {name(130, 172, '영상변류기 ZCT', zct, 'end')}
            <Wire pts={[[157, 146], [238, 146]]} {...ct} />
            <Wire pts={[[164, 168], [238, 168]]} {...zct} />
            {box(238, 137, 34, 18, ocr)}
            <Txt x={255} y={150} color="var(--text)">OCR</Txt>
            {box(238, 159, 34, 18, ocr)}
            <Txt x={255} y={172} color="var(--text)">GR</Txt>
            <path d="M255 137L255 108L154 108L154 114M272 168L282 168L282 108L255 108" fill="none" stroke={ocr.color} strokeWidth={ocr.width} strokeDasharray="4 3" />
            {/* 모선 */}
            <Wire pts={[[80, 188], [290, 188]]} color="var(--text)" width={3} />
            <Nodes at={[[150, 188], [100, 188], [260, 188], [150, 100], [150, 40]]} />
            {/* 변압기 쪽 */}
            <Wire pts={[[100, 188], [100, 193]]} {...bare} />
            {box(95, 193, 10, 16, pf)}
            <Wire pts={[[100, 193], [100, 209]]} {...pf} />
            {name(110, 205, 'PF', pf)}
            {ring(100, 218, 9, 9, tr)}
            {ring(100, 231, 9, 9, tr)}
            {name(114, 229, '변압기 TR', tr)}
            <Wire pts={[[100, 240], [100, 244]]} {...bare} />
            {box(93, 244, 14, 14, lv)}
            {name(114, 255, '저압 차단기', lv)}
            <Wire pts={[[100, 258], [100, 264]]} {...bare} />
            {box(76, 264, 48, 18, bare)}
            <Txt x={100} y={277} color="var(--text)">분전반</Txt>
            {/* 콘덴서 쪽 */}
            <Sym kind="L" x={260} y={188} rot={90} len={34} color={sc.color} width={sc.width} />
            <Sym kind="C" x={260} y={222} rot={90} len={30} color={sc.color} width={sc.width} />
            <Wire pts={[[260, 222], [308, 222]]} {...bare} />
            <Sym kind="L" x={308} y={222} rot={90} len={30} color={sc.color} width={sc.width} />
            <Wire pts={[[308, 252], [260, 252]]} {...bare} />
            <Nodes at={[[260, 222], [260, 252]]} />
            {name(248, 209, '직렬리액터 SR', sc, 'end')}
            {name(242, 241, '콘덴서 SC', sc, 'end')}
            {name(298, 268, '방전코일 DC', sc, 'middle')}
          </svg>
          <Seg label="하는 일로 묶기" options={OPTIONS} value={group} onChange={setGroup} />
          <p className="fig-note">{NOTES[group]}</p>
        </div>
      )}
    </FigFrame>
  );
}
