import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { Nodes, Round, Sym, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { abs, circuit, loadR, M, num } from './induction.math';

const [LEFT, G, B, RIGHT, TOP, BOTTOM] = [24, 150, 194, 328, 56, 176];

/** 슬립을 바꾸면 R 하나가 바뀌면서 세 전류가 어떻게 달라지는가 */
export default function MotorCircuit() {
  const [s, setS] = useState(0.04);
  const c = circuit(s);
  const R = loadR(s, M.r2);
  const [i1, i0, i2] = [abs(c.I1), abs(c.I0), abs(c.I2)];
  const pf = c.I1[0] / i1;
  const part = (kind: 'R' | 'L', x: number, name: string, value: string) => (
    <g>
      <rect x={x - 20} y={TOP - 9} width={40} height={18} fill="var(--surface)" />
      <Sym kind={kind} x={x - 20} y={TOP} len={40} />
      <text x={x} y={36} fontSize="13" textAnchor="middle">{svgSub(name)}</text>
      <text x={x} y={78} fontSize="12" textAnchor="middle" fill="var(--accent)">{value}</text>
    </g>
  );
  return (
    <FigFrame title="유도전동기의 등가회로(1상, 1차로 환산)">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="전원, 1차 저항과 리액턴스, 여자 가지, 2차 리액턴스와 저항, 기계적 출력을 대표하는 저항 R">
            <Wire pts={[[LEFT, 101], [LEFT, TOP], [RIGHT, TOP]]} />
            <Wire pts={[[LEFT, 129], [LEFT, BOTTOM], [RIGHT, BOTTOM]]} />
            <Wire pts={[[G, TOP], [G, BOTTOM]]} />
            <Wire pts={[[B, TOP], [B, BOTTOM]]} />
            <Nodes at={[[G, TOP], [B, TOP], [G, BOTTOM], [B, BOTTOM]]} />
            <Round x={LEFT} y={115} mark="~" />
            <text x={LEFT + 18} y={120} fontSize="13">{svgSub('V_1')}</text>
            {part('R', 66, 'r_1', `${M.r1} Ω`)}
            {part('L', 112, 'x_1', `${M.x1} Ω`)}
            {part('L', 234, 'x_2′', `${M.x2} Ω`)}
            {part('R', 288, 'r_2′', `${M.r2} Ω`)}
            {[[G, 'R', 'g_0'], [B, 'L', 'b_0']].map(([x, kind, name]) => (
              <g key={name as string}>
                <rect x={(x as number) - 9} y={94} width={18} height={44} fill="var(--surface)" />
                <Sym kind={kind as 'R' | 'L'} x={x as number} y={94} len={44} rot={90} />
                <text x={(x as number) + 12} y={120} fontSize="13">{svgSub(name as string)}</text>
              </g>
            ))}
            {s === 0 ? (
              <g>
                <Wire pts={[[RIGHT, TOP], [RIGHT, 92]]} />
                <Wire pts={[[RIGHT, 140], [RIGHT, BOTTOM]]} />
              </g>
            ) : (
              <g>
                <Wire pts={[[RIGHT, TOP], [RIGHT, BOTTOM]]} />
                {s < 1 && <><rect x={RIGHT - 9} y={92} width={18} height={48} fill="var(--surface)" /><Sym kind="R" x={RIGHT} y={92} len={48} rot={90} /></>}
              </g>
            )}
            <text x={RIGHT - 14} y={110} fontSize="13" textAnchor="end">R</text>
            <text x={RIGHT - 14} y={128} fontSize="12" textAnchor="end" fill="var(--accent)">{s === 0 ? '∞(끊김)' : `${num(R)} Ω`}</text>
            <Arrow x1={28} y1={18} x2={60} y2={18} color="var(--flow)" width={2} head={8} />
            <text x={66} y={23} fontSize="13" fill="var(--flow)">{svgSub('I_1')}</text>
            <Arrow x1={172} y1={64} x2={172} y2={90} color="var(--flow)" width={2} head={8} />
            <text x={172} y={160} fontSize="13" textAnchor="middle" fill="var(--flow)">{svgSub('I_0')}</text>
            <Arrow x1={232} y1={18} x2={264} y2={18} color="var(--flow)" width={2} head={8} />
            <text x={270} y={23} fontSize="13" fill="var(--flow)">{svgSub('I_2′')}</text>
            <text x={LEFT} y={200} fontSize="12" fill="var(--flow)">{svgSub(`I_1 = ${i1.toFixed(1)} A`)}</text>
            <text x={172} y={200} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub(`I_0 = ${i0.toFixed(1)} A`)}</text>
            <text x={350} y={200} fontSize="12" textAnchor="end" fill="var(--flow)">{svgSub(`I_2′ = ${i2.toFixed(1)} A`)}</text>
            <text x={180} y={224} fontSize="13" textAnchor="middle">{`1차 쪽 역률 ${pf.toFixed(2)}`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="운전 상태" options={[{ value: 0, label: '동기속도' }, { value: 0.04, label: '슬립 4%' }, { value: 1, label: '기동' }]} value={s} onChange={setS} />
            <Slider label="슬립 s" min={0} max={1} step={0.01} value={s} onChange={setS} format={(v) => v.toFixed(2)} />
            <p className="fig-note">{s === 0 ? 'R 이 끊긴 것과 같아 2차에는 전류가 없다. 1차에는 여자전류만 흐른다.' : s === 1 ? 'R 이 0이다. 2차를 단락한 변압기와 같아 큰 전류가 흐른다.' : '부하가 늘어 슬립이 커지면 R 이 작아지고 전류가 는다.'} 선간 380 V, 60 Hz, 4극으로 정한 모형이다. 화살표는 양의 방향만 나타낸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
