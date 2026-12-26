import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Ground, Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { distributed, PER_KM, piCircuit, tCircuit, totals, type Abcd } from './two-port.math';

type Kind = 't' | 'pi';
const series = (x: number, len: number, name: string) => <Sym kind="Z" x={x} y={30} len={len} label={name} />;
const shunt = (x: number, name: string, side: 1 | -1) => (
  <g>
    <Sym kind="C" x={x} y={30} rot={90} len={52} />
    <Txt x={x + side * 16} y={61} anchor={side === 1 ? 'start' : 'end'} size={13}>{name}</Txt>
  </g>
);

/** T 와 π 는 A, D 는 같고 B 와 C 가 서로 다르며, 선로가 길어질수록 고르게 퍼진 선로의 값에서 벗어난다 */
export default function TpiConstants() {
  const [kind, setKind] = useState<Kind>('pi');
  const [l, setL] = useState(100);
  const { Z, Y } = totals(l);
  const m: Abcd = (kind === 't' ? tCircuit : piCircuit)(Z, Y);
  const e = distributed(Z, Y);
  const rows = [
    { name: 'A = D', v: m.A.re, x: e.A.re, show: (v: number) => v.toFixed(4) },
    { name: 'B [Ω]', v: m.B.im, x: e.B.im, show: (v: number) => `j${v.toFixed(1)}` },
    { name: 'C [mS]', v: m.C.im * 1000, x: e.C.im * 1000, show: (v: number) => `j${v.toFixed(4)}` },
  ];
  const off = (v: number, x: number) => { const p = (v / x - 1) * 100; return Math.abs(p) < 0.05 ? '0.0%' : `${p > 0 ? '+' : '−'}${Math.abs(p).toFixed(1)}%`; };
  return (
    <FigFrame title="T회로와 π회로의 4단자정수">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 112" role="img" aria-label={kind === 't' ? '직렬 Z/2 두 개 사이에 병렬 Y가 있는 T회로' : '직렬 Z 양 끝에 병렬 Y/2가 있는 π회로'}>
            <Wire pts={[[30, 82], [330, 82]]} />
            <Ground x={180} y={82} />
            {kind === 't' ? (
              <>
                <Wire pts={[[30, 30], [80, 30]]} />{series(80, 70, 'Z/2')}<Wire pts={[[150, 30], [210, 30]]} />{series(210, 70, 'Z/2')}<Wire pts={[[280, 30], [330, 30]]} />
                {shunt(180, 'Y', 1)}
                <Nodes at={[[180, 30], [180, 82]]} />
              </>
            ) : (
              <>
                <Wire pts={[[30, 30], [140, 30]]} />{series(140, 80, 'Z')}<Wire pts={[[220, 30], [330, 30]]} />
                {shunt(90, 'Y/2', 1)}{shunt(270, 'Y/2', -1)}
                <Nodes at={[[90, 30], [90, 82], [270, 30], [270, 82]]} />
              </>
            )}
            <Nodes at={[[30, 30], [30, 82], [330, 30], [330, 82]]} />
            <Txt x={14} y={61} size={13}>E_s</Txt>
            <Txt x={346} y={61} size={13}>E_r</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 132" role="img" aria-label="회로의 4단자정수와 고르게 퍼진 선로의 값">
            <g fontSize="12" fill="var(--muted)">
              <text x={136} y={16} textAnchor="middle">{kind === 't' ? 'T회로' : 'π회로'}</text>
              <text x={234} y={16} textAnchor="middle">고르게 퍼짐</text>
              <text x={348} y={16} textAnchor="end">어긋남</text>
            </g>
            <line x1={10} y1={24} x2={350} y2={24} stroke="var(--line)" />
            <g fontSize="13" fill="var(--text)">
              {rows.map((r, i) => (
                <g key={r.name}>
                  <text x={12} y={46 + i * 26}>{r.name}</text>
                  <text x={136} y={46 + i * 26} textAnchor="middle">{r.show(r.v)}</text>
                  <text x={234} y={46 + i * 26} textAnchor="middle">{r.show(r.x)}</text>
                  <text x={348} y={46 + i * 26} textAnchor="end">{off(r.v, r.x)}</text>
                </g>
              ))}
              <text x={12} y={124}>{svgSub(`Z = j${Z.im.toFixed(1)} Ω, Y = j${(Y.im * 1000).toFixed(4)} mS`)}</text>
            </g>
          </svg>
          <div className="fig-body">
            <Seg label="회로" options={[{ value: 'pi', label: 'π회로' }, { value: 't', label: 'T회로' }]} value={kind} onChange={(v) => setKind(v as Kind)} />
            <Slider label="선로 길이" min={50} max={400} step={10} value={l} onChange={setL} format={(v) => `${v} km`} />
            <p className="fig-note">{`1 km에 j${PER_KM.x} Ω, j${PER_KM.b} μS인 선로(60 Hz, 약 1.33 mH와 0.0083 μF)를 정했고 저항과 누설은 뺐다.`} ‘고르게 퍼짐’은 다음 절의 식으로 셈한 값이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
