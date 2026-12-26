import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { loss, opened, ring } from './ring.math';

const R = [0.1, 0.2, 0.2];
const CLOSED = [{ value: true, label: '고리를 닫음' }, { value: false, label: '한 곳을 열음' }] as const;
const n1 = (v: number) => minus((Math.abs(v) < 0.05 ? 0 : v).toFixed(1));

/** 고리를 닫으면 전류가 두 쪽으로 저항에 반비례해 나뉘어, 강하와 손실이 준다 */
export default function RingCurrent() {
  const [closed, setClosed] = useState(true);
  const [ib, setIb] = useState(60);
  const [ic, setIc] = useState(80);
  const s = (closed ? ring : opened)(R, [ib, ic]);
  /** 구간 k 의 화살표: 양이면 A → B → C → A 쪽 */
  const flows = [
    { x: 100, y: 50, dx: 1, dy: 0, name: `0.1 Ω` },
    { x: 300, y: 112, dx: 0, dy: 1, name: `0.2 Ω` },
    { x: 130, y: 174, dx: -1, dy: 0, name: `0.2 Ω` },
  ];
  const low = s.drops[0] > s.drops[1] + 1e-9 ? 'B' : s.drops[1] > s.drops[0] + 1e-9 ? 'C' : 'B·C';
  return (
    <FigFrame title="환상선로의 전류 나누기">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 206" role="img" aria-label="급전점 A 에서 B, C 를 거쳐 다시 A 로 돌아오는 고리 모양의 선로">
            <Wire pts={[[40, 50], [300, 50], [300, 174], [40, 174]]} />
            {closed ? <Wire pts={[[40, 174], [40, 50]]} /> : (
              <>
                <Wire pts={[[40, 50], [40, 92]]} />
                <Wire pts={[[40, 132], [40, 174]]} />
              </>
            )}
            <Nodes at={[[40, 50], [300, 50], [300, 174]]} />
            <Txt x={40} y={38}>A (급전점)</Txt>
            <Txt x={300} y={38}>B</Txt>
            <Txt x={314} y={169}>C</Txt>
            {ib > 0 && <Arrow x1={300} y1={50} x2={340} y2={20} color="var(--flow)" />}
            <Txt x={340} y={14} anchor="end" color="var(--flow)">{`${ib} A`}</Txt>
            {ic > 0 && <Arrow x1={300} y1={174} x2={340} y2={204} color="var(--flow)" />}
            <Txt x={292} y={196} anchor="end" color="var(--flow)">{`${ic} A`}</Txt>
            {flows.map((f, k) => {
              const i = s.sections[k];
              const zero = Math.abs(i) < 0.05;
              const sign = i < 0 ? -1 : 1;
              const len = 24;
              const [dx, dy] = [f.dx * sign * len / 2, f.dy * sign * len / 2];
              return (
                <g key={k}>
                  {!zero && <Arrow x1={f.x - dx + (f.dx ? 40 : -12)} y1={f.y - dy + (f.dx ? -12 : 0)} x2={f.x + dx + (f.dx ? 40 : -12)} y2={f.y + dy + (f.dx ? -12 : 0)} color="var(--flow)" width={2.6} />}
                  <Txt x={f.dx ? f.x + 40 : f.x - 24} y={f.dx ? f.y - 20 : f.y + 4} anchor={f.dx ? 'middle' : 'end'} color="var(--flow)">{`${n1(Math.abs(i))} A`}</Txt>
                  <Txt x={f.dx ? f.x + 40 : f.x + 8} y={f.dx ? f.y + 16 : f.y + 4} anchor={f.dx ? 'middle' : 'start'} color="var(--muted)">{f.name}</Txt>
                </g>
              );
            })}
            {!closed && <Txt x={48} y={116} anchor="start" color="var(--muted)">열린 곳</Txt>}
          </svg>
          <div className="fig-body">
            <Seg label="고리" options={CLOSED} value={closed} onChange={setClosed} />
            <Slider label="B의 부하" min={0} max={100} step={10} value={ib} onChange={setIb} format={(v) => `${v} A`} />
            <Slider label="C의 부하" min={0} max={100} step={10} value={ic} onChange={setIc} format={(v) => `${v} A`} />
            <p className="fig-note">
              <strong>{`선 하나의 손실 ${Math.round(loss(R, s.sections))} W, 가장 큰 강하 ${Math.max(...s.drops).toFixed(1)} V`}</strong><br />
              {`${low}의 전압이 가장 낮다. 화살표는 방향만 보인다. 부하의 역률은 같고, 구간의 값은 선 하나의 저항이다.`}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
