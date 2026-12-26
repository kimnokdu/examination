import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { PRIMARY, booster } from './voltage.math';

const [BIG, X0] = [726, 96];
const bar = (kva: number) => (kva / BIG) * 190;
const num = (v: number) => Number(v.toFixed(1)).toLocaleString('en-US');

/** 작은 승압 권선의 용량만으로 그 수십 배의 부하를 올려 준다 */
export default function Booster() {
  const [e2, setE2] = useState(220);
  const [I2, setI2] = useState(50);
  const b = booster(PRIMARY, PRIMARY, e2, I2);
  return (
    <FigFrame title="승압기의 자기용량과 부하용량">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label="1차 권선을 선 사이에, 직렬 권선을 선에 넣은 승압기의 결선과 두 용량의 막대">
            <Wire pts={[[36, 50], [160, 50]]} />
            <Sym kind="L" x={160} y={50} len={70} />
            <Wire pts={[[230, 50], [324, 50]]} />
            <Wire pts={[[36, 136], [324, 136]]} />
            <Sym kind="L" x={120} y={58} rot={90} len={70} />
            <Wire pts={[[120, 50], [120, 58]]} />
            <Wire pts={[[120, 128], [120, 136]]} />
            <Nodes at={[[120, 50], [120, 136]]} />
            {[50, 136].flatMap((y) => [36, 324].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r={3.5} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.6} />))}
            <Txt x={195} y={28}>{`직렬 권선 e_2 = ${e2} V`}</Txt>
            <Txt x={134} y={97} anchor="start">{`1차 권선 e_1`}</Txt>
            <Txt x={36} y={90} anchor="start">{`E_1 = 6,600 V`}</Txt>
            <Txt x={324} y={108} anchor="end">{`E_2 = ${num(b.E2)} V`}</Txt>
            <Arrow x1={256} y1={38} x2={304} y2={38} color="var(--flow)" />
            <Txt x={312} y={30} color="var(--flow)">{`I_2`}</Txt>
            {[['자기용량', b.self, 'var(--text)', 172], ['부하용량', b.load, 'var(--muted)', 206]].map(([name, v, color, y]) => (
              <g key={name as string}>
                <Txt x={84} y={(y as number) + 13} anchor="end">{name as string}</Txt>
                <rect x={X0} y={y as number} width={bar(v as number)} height={18} fill={color as string} stroke="none" />
                <Txt x={X0 + bar(v as number) + 6} y={(y as number) + 13} anchor="start">{`${num(v as number)} kVA`}</Txt>
              </g>
            ))}
            <Txt x={X0} y={244} anchor="start">{`자기용량은 부하용량의 ${((b.self / b.load) * 100).toFixed(1)} %`}</Txt>
          </svg>
          <Slider label="e_2" min={110} max={660} step={110} value={e2} onChange={setE2} format={(v) => `${v} V`} />
          <Slider label="부하전류 I_2" min={10} max={100} step={10} value={I2} onChange={setI2} format={(v) => `${v} A`} />
          <p className="fig-note">단상 승압기이고 권선의 손실은 없다고 본다. 1차 권선의 정격 e₁은 6,600 V다.</p>
        </div>
      )}
    </FigFrame>
  );
}
