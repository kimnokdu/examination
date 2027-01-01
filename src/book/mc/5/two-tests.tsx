import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { Nodes, Round, Sym, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { locked, noLoad, TEST } from './circle-diagram.math';

const [LEFT, G, B, RIGHT, TOP, BOTTOM] = [24, 128, 172, 320, 46, 156];

/** 두 시험에서 전류가 어느 가지로 흐르는지, 그래서 어느 값이 나오는지 알게 된다 */
export default function TwoTests() {
  const [test, setTest] = useState<'free' | 'lock'>('free');
  const free = test === 'free';
  const m = free ? noLoad() : locked();
  const on = (live: boolean) => ({ color: live ? 'var(--flow)' : 'var(--muted)', width: live ? 2.8 : 1.1 });
  const series = !free;
  const part = (kind: 'R' | 'L', x: number, name: string, live: boolean) => (
    <g>
      <rect x={x - 20} y={TOP - 9} width={40} height={18} fill="var(--surface)" />
      <Sym kind={kind} x={x - 20} y={TOP} len={40} {...on(live)} />
      <text x={x} y={30} fontSize="13" textAnchor="middle" fill={live ? 'var(--text)' : 'var(--muted)'}>{svgSub(name)}</text>
    </g>
  );
  return (
    <FigFrame title="두 시험에서 전류가 흐르는 길(1상)">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label={free ? '무부하시험. 전류가 여자 가지로만 흐르고 2차 쪽은 끊긴 것과 같다' : '구속시험. 전류가 1차와 2차의 저항과 리액턴스를 지나고 여자 가지는 거의 쓰지 않는다'}>
            <Wire pts={[[LEFT, 87], [LEFT, TOP], [G, TOP]]} {...on(true)} />
            <Wire pts={[[LEFT, 115], [LEFT, BOTTOM], [G, BOTTOM]]} {...on(true)} />
            <Wire pts={[[G, TOP], [RIGHT, TOP]]} {...on(series)} />
            <Wire pts={[[G, BOTTOM], [RIGHT, BOTTOM]]} {...on(series)} />
            <Wire pts={[[G, TOP], [G, BOTTOM]]} {...on(free)} />
            <Wire pts={[[G, TOP], [B, TOP]]} {...on(true)} />
            <Wire pts={[[G, BOTTOM], [B, BOTTOM]]} {...on(true)} />
            <Wire pts={[[B, TOP], [B, BOTTOM]]} {...on(free)} />
            <Nodes at={[[G, TOP], [B, TOP], [G, BOTTOM], [B, BOTTOM]]} />
            <Round x={LEFT} y={101} mark="~" />
            {part('R', 60, 'r_1', true)}
            {part('L', 100, 'x_1', true)}
            {part('L', 220, 'x_2′', series)}
            {part('R', 276, 'r_2′', series)}
            {([[G, 'R', 'g_0'], [B, 'L', 'b_0']] as const).map(([x, kind, name]) => (
              <g key={name}>
                <rect x={x - 9} y={80} width={18} height={44} fill="var(--surface)" />
                <Sym kind={kind} x={x} y={80} len={44} rot={90} {...on(free)} />
                <text x={x + 12} y={106} fontSize="13" fill={free ? 'var(--text)' : 'var(--muted)'}>{svgSub(name)}</text>
              </g>
            ))}
            {free ? (
              <g>
                <Wire pts={[[RIGHT, TOP], [RIGHT, 78]]} {...on(false)} />
                <Wire pts={[[RIGHT, 126], [RIGHT, BOTTOM]]} {...on(false)} />
                <text x={RIGHT - 8} y={98} fontSize="12" textAnchor="end" fill="var(--muted)">끊긴 것과</text>
                <text x={RIGHT - 8} y={116} fontSize="12" textAnchor="end" fill="var(--muted)">같다(s≈0)</text>
              </g>
            ) : (
              <g>
                <Wire pts={[[RIGHT, TOP], [RIGHT, BOTTOM]]} {...on(true)} />
                <text x={RIGHT - 10} y={98} fontSize="12" textAnchor="end">s = 1</text>
                <text x={RIGHT - 10} y={116} fontSize="12" textAnchor="end">2차 단락</text>
              </g>
            )}
            <Arrow x1={26} y1={12} x2={58} y2={12} color="var(--flow)" width={2} head={8} />
            <text x={64} y={17} fontSize="13" fill="var(--flow)">{free ? svgSub('I_0') : svgSub('I_s')}</text>
            <text x={180} y={180} fontSize="12" textAnchor="middle">{`선간전압 ${free ? m.V.toFixed(0) : m.V.toFixed(0)} V, 선전류 ${m.I.toFixed(1)} A`}</text>
            <text x={180} y={204} fontSize="12" textAnchor="middle">{`3상 입력 ${m.P.toFixed(0)} W`}</text>
          </svg>
          <Seg label="시험" options={[{ value: 'free', label: '무부하시험' }, { value: 'lock', label: '구속시험' }]} value={test} onChange={setTest} />
          <p className="fig-note">{free
            ? `정격전압을 걸고 짐 없이 돌린다. 입력은 거의 철손과 기계손인데, 이 모형은 기계손을 0으로 두었다. r₁, x₁의 전압강하와 r₁의 동손은 작아 무시했다.`
            : `회전자를 붙잡고 정격전류 ${TEST.Is} A 가 흐를 만큼만 전압을 올린다. 입력은 거의 1차와 2차의 동손이다. 여자 가지의 전류는 ${locked().I0.toFixed(1)} A 로 작아 버린다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}
