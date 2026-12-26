import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Seg } from '../../../visuals/common/Seg';
import { Arrow } from '../../../visuals/common/Arrow';
import { Round } from '../../../visuals/common/symbols';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { breakerMva, fault, type Plant, type Point } from './short-circuit.math';

const BASES = [10, 20, 50, 100, 200, 500];
const PLANTS: readonly { value: Plant; label: string }[] = [
  { value: 'one', label: '변압기 1대' }, { value: 'two', label: '2대 병렬' }, { value: 'reactor', label: '2대+리액터' },
];
const POINTS: readonly { value: Point; label: string }[] = [{ value: 0, label: 'F1 고장' }, { value: 1, label: 'F2 고장' }, { value: 2, label: 'F3 고장' }];
/** 모선의 가로 자리 */
const BUS = [88, 242, 336];
const Y = 78;
function Line({ d, width = 1.5 }: { d: string; width?: number }) {
  return <path d={d} fill="none" stroke="var(--text)" strokeWidth={width} />;
}
const two2 = (v: number) => String(Math.round(v * 100) / 100);
const comma = (v: number) => Math.round(v).toLocaleString('en-US');
/** 고장점 바로 앞의 전류 화살표: F1, F2, F3 */
const ARROWS = [[44, 76], [198, 230], [264, 298]];

function Transformer({ y }: { y: number }) {
  return (
    <g fill="none" stroke="var(--text)" strokeWidth={1.5}>
      <circle cx={130} cy={y} r={9} />
      <circle cx={142} cy={y} r={9} />
    </g>
  );
}

/** 고장점까지의 %Z 가 단락전류를 정하고, 기준용량을 바꾸어도 전류는 같다 */
export default function FaultPoint() {
  const [point, setPoint] = useState<Point>(1);
  const [plant, setPlant] = useState<Plant>('two');
  const [at, setAt] = useState(3);
  const base = BASES[at];
  const f = fault(base, plant, point);
  const pair = plant !== 'one';
  const reactor = plant === 'reactor';
  const each = two2(pair ? f.tr * 2 : f.tr);
  const wide = (k: number) => (k <= point ? 3.6 : 1.5);
  return (
    <FigFrame title="고장점, 기준용량, 한류리액터">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 160" role="img" aria-label="전원에서 154 kV 모선, 변압기, 22.9 kV 모선을 거쳐 선로 끝까지의 단선도">
            <Round x={20} y={Y} mark="G" r={13} />
            <Line d={`M33 ${Y} H${BUS[0]}`} width={wide(0)} />
            <rect x={46} y={Y - 7} width={28} height={14} fill="var(--surface)" stroke="var(--text)" />
            {pair ? (
              <>
                <Line d={`M${BUS[0]} ${Y} H104 V${Y - 24} H121 M151 ${Y - 24} H168 V${Y} M104 ${Y} V${Y + 24} H121 M151 ${Y + 24} H168 V${Y}`} width={wide(1)} />
                <Transformer y={Y - 24} />
                <Transformer y={Y + 24} />
              </>
            ) : (
              <>
                <Line d={`M${BUS[0]} ${Y} H121 M151 ${Y} H168`} width={wide(1)} />
                <Transformer y={Y} />
              </>
            )}
            <Line d={`M168 ${Y} H${BUS[1]}`} width={wide(1)} />
            {reactor && <path d={`M188 ${Y} A4.5 6 0 0 1 197 ${Y} A4.5 6 0 0 1 206 ${Y} A4.5 6 0 0 1 215 ${Y} A4.5 6 0 0 1 224 ${Y}`} fill="var(--bg)" stroke="var(--text)" strokeWidth={1.8} />}
            <Line d={`M${BUS[1]} ${Y} H${BUS[2]}`} width={wide(2)} />
            <rect x={274} y={Y - 7} width={30} height={14} fill="var(--bg)" stroke="var(--text)" />
            {BUS.map((x, k) => (
              <g key={x}>
                <line x1={x} y1={Y - 22} x2={x} y2={Y + 22} stroke="var(--text)" strokeWidth={4} />
                <text x={x} y={16} fontSize="12" textAnchor="middle">{`F${k + 1}`}</text>
                <text x={x} y={31} fontSize="12" textAnchor="middle">{`${Math.round(f.volts[k])}%`}</text>
              </g>
            ))}
            <Arrow x1={ARROWS[point][0]} y1={Y - 18} x2={ARROWS[point][1]} y2={Y - 18} color="var(--flow)" width={2.6} head={9} />
            <text x={(ARROWS[point][0] + ARROWS[point][1]) / 2} y={Y - 29} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub(`I_s (${f.kv} kV)`)}</text>
            <path d={`M${BUS[point] + 10} ${Y - 16} L${BUS[point] - 4} ${Y + 3} H${BUS[point] + 7} L${BUS[point] - 6} ${Y + 24}`} fill="none" stroke="var(--bad)" strokeWidth={2.6} />
            <text x={50} y={128} fontSize="12" textAnchor="middle">전원</text>
            <text x={50} y={145} fontSize="12" textAnchor="middle">{`${two2(f.source)}%`}</text>
            <text x={136} y={128} fontSize="12" textAnchor="middle">{pair ? '변압기 2대' : '변압기'}</text>
            <text x={136} y={145} fontSize="12" textAnchor="middle">{pair ? `각 ${each}%` : `${each}%`}</text>
            {reactor && <><text x={206} y={128} fontSize="12" textAnchor="middle">리액터</text><text x={206} y={145} fontSize="12" textAnchor="middle">{`${two2(f.reactor)}%`}</text></>}
            <text x={289} y={128} fontSize="12" textAnchor="middle">선로</text>
            <text x={289} y={145} fontSize="12" textAnchor="middle">{`${two2(f.line)}%`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="고장점" options={POINTS} value={point} onChange={setPoint} />
            <Seg label="설비" options={PLANTS} value={plant} onChange={setPlant} />
            <Slider label="기준용량" min={0} max={BASES.length - 1} step={1} value={at} onChange={setAt} format={(v) => `${BASES[v]} MVA`} />
            <p className="fig-note">
              합성 %Z <strong>{two2(f.total)}%</strong>, {htmlSub('I_n')} = {f.rated >= 1 ? `${f.rated.toFixed(2)} kA` : `${f.rated < 0.1 ? (f.rated * 1000).toFixed(1) : Math.round(f.rated * 1000)} A`} ({f.kv} kV)<br />
              단락전류 <strong>{f.short.toFixed(2)} kA</strong>, 단락용량 <strong>{comma(f.mva)} MVA</strong><br />
              차단기 {f.breaker.kv} kV {f.breaker.ka} kA({comma(breakerMva(f.breaker.kv, f.breaker.ka))} MVA)<br />
              {f.enough ? `단락전류가 ${f.breaker.ka} kA 이하라 끊을 수 있다.` : <span style={{ color: 'var(--bad)' }}>단락전류가 {f.breaker.ka} kA를 넘어 끊지 못한다.</span>}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
