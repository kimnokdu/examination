import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Round, Sym, Txt, Wire, Nodes } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { R1, R2, exciting, openTest, series, shortTest } from './transformer-tests.math';

type Test = 'dc' | 'open' | 'short';
const TESTS: readonly { value: Test; label: string }[] = [{ value: 'dc', label: '저항 측정' }, { value: 'open', label: '무부하' }, { value: 'short', label: '단락' }];

/** 전원, 계기, 시험하는 권선, 반대쪽 단자의 처리 */
function Circuit({ test, v, i, w }: { test: Test; v: number; i: number; w: number }) {
  const fix = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(x < 1 ? 2 : 1));
  const side = test === 'open' ? '저압' : '고압';
  return (
    <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label="시험하는 권선에 전원과 전류계, 전압계를 이은 회로">
      <Wire pts={[[30, 70], [30, 40], [74, 40]]} />
      {test === 'dc' ? <Wire pts={[[102, 40], [240, 40], [240, 55]]} /> : <><Wire pts={[[102, 40], [130, 40]]} /><Wire pts={[[158, 40], [240, 40], [240, 55]]} /></>}
      <Wire pts={[[30, 98], [30, 130], [240, 130], [240, 115]]} />
      <Round x={30} y={84} mark={test === 'dc' ? '=' : '~'} />
      <Round x={88} y={40} mark="A" />
      {test !== 'dc' && <Round x={144} y={40} mark="W" />}
      <Wire pts={[[190, 40], [190, 71]]} />
      <Wire pts={[[190, 99], [190, 130]]} />
      <Round x={190} y={85} mark="V" />
      <Nodes at={[[190, 40], [190, 130]]} />
      <Sym kind="L" x={240} y={55} rot={90} len={60} />
      {test !== 'dc' && <>
        <path d="M256 55V115M262 55V115" stroke="var(--muted)" strokeWidth={1.5} />
        <Sym kind="L" x={278} y={115} rot={270} len={60} />
        <Wire pts={[[278, 55], [278, 40], [322, 40]]} />
        <Wire pts={[[278, 115], [278, 130], [322, 130]]} />
        {test === 'short' ? <Wire pts={[[322, 40], [322, 130]]} color="var(--accent)" width={3} /> : <>
          <circle cx={324} cy={40} r={3} fill="var(--surface)" stroke="currentColor" />
          <circle cx={324} cy={130} r={3} fill="var(--surface)" stroke="currentColor" />
        </>}
        <Txt x={316} y={22}>{test === 'short' ? '저압 단락' : '고압 개방'}</Txt>
      </>}
      <Txt x={230} y={158}>{`${side} 권선`}</Txt>
      <Txt x={88} y={16} color="var(--accent)">{`${fix(i)} A`}</Txt>
      {test !== 'dc' && <Txt x={144} y={16} color="var(--accent)">{`${fix(w)} W`}</Txt>}
      <Txt x={170} y={90} anchor="end" color="var(--accent)">{`${fix(v)} V`}</Txt>
    </svg>
  );
}

/** 시험마다 거는 것, 읽는 것, 나오는 값이 다르다 */
export default function TransformerTests() {
  const [test, setTest] = useState<Test>('open');
  const [level, setLevel] = useState(100);
  const k = level / 100;
  const meters = test === 'open' ? openTest(k) : test === 'short' ? shortTest(k) : { v: R1, i: 1, w: 0 };
  const e = level > 0 ? exciting(openTest(k)) : null;
  const z = level > 0 ? series(shortTest(k)) : null;
  return (
    <FigFrame title="시험에서 읽는 값">
      {() => (
        <>
          <Circuit test={test} {...meters} />
          <div className="fig-body">
            <Seg label="시험" options={TESTS} value={test} onChange={(t) => { setTest(t); setLevel(100); }} />
            {test !== 'dc' && <Slider label={test === 'open' ? '전압(정격비)' : '전류(정격비)'} min={0} max={100} step={10} value={level} onChange={setLevel} format={(v) => `${v}%`} />}
            <p className="fig-note" aria-live="polite">
              {test === 'dc' && <>직류 전압을 전류로 나누면 고압 권선의 저항 <strong>{R1} Ω</strong>이다. 저압 권선도 같은 방법으로 재면 {R2} Ω이다.</>}
              {test === 'open' && (e === null ? '전압을 걸지 않아 읽을 값이 없다.' : <>
                여자 컨덕턴스 {e.g.toFixed(4)} S, 서셉턴스 {e.b.toFixed(4)} S(저압 쪽에서 본 값).{' '}
                {level === 100 ? <>정격전압이므로 입력 <strong>100 W가 철손</strong>이다.</> : '정격전압이 아니므로 이 입력은 이 변압기의 철손이 아니다.'}
              </>)}
              {test === 'short' && (z === null ? '전류가 흐르지 않아 읽을 값이 없다.' : <>
                1차 환산 저항 {z.r.toFixed(1)} Ω, 리액턴스 {z.x.toFixed(1)} Ω.{' '}
                {level === 100 ? <>정격전류이므로 입력 <strong>150 W가 전부하 동손</strong>이고, 전압 80 V가 임피던스 전압이다. %Z {z.pZ.toFixed(1)}%, p {z.p.toFixed(1)}%, q {z.q.toFixed(1)}%.</> : '정격전류가 아니므로 입력은 전부하 동손이 아니고, 전압도 임피던스 전압이 아니다.'}
              </>)}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
