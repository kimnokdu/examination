import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { maxLoad, share } from './parallel.math';

const A = { p: 300, z: 4 };
const PB = 500;
/** 정격(100%)의 막대 길이 */
const FULL = 150;
const X = 56;

/** %임피던스가 작은 쪽이 제 용량에 견주어 더 많이 맡아 먼저 과부하가 된다 */
export default function LoadShare() {
  const [zb, setZb] = useState(5);
  const [total, setTotal] = useState(560);
  const b = { p: PB, z: zb };
  const [pa] = share(total, A, b);
  const a = Math.round(pa);
  const rows = [
    { name: 'A', unit: A, got: a, y: 34 },
    { name: 'B', unit: b, got: total - a, y: 92 },
  ];
  const max = maxLoad(A, b);
  return (
    <FigFrame title="병렬운전의 부하 분담">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 140" role="img" aria-label="두 변압기가 맡는 부하를 저마다의 정격에 견준 막대">
            {rows.map((r) => {
              const rate = r.got / r.unit.p;
              const over = rate > 1.0005;
              return (
                <g key={r.name}>
                  <text x={8} y={r.y - 8} fontSize="12">{`${r.name}: ${r.unit.p} kVA, %Z = ${r.unit.z}%`}</text>
                  <rect x={X} y={r.y} width={FULL} height={20} fill="none" stroke="var(--line)" />
                  <rect x={X} y={r.y} width={rate * FULL} height={20} rx={2} fill={over ? 'var(--bad)' : 'var(--accent)'} />
                  <text x={352} y={r.y - 8} fontSize="12" textAnchor="end" fill={over ? 'var(--bad)' : 'var(--text)'}>{`${r.got} kVA · ${Math.round(100 * rate)}%${over ? ' 과부하' : ''}`}</text>
                </g>
              );
            })}
            <path d={`M${X + FULL} 30V56M${X + FULL} 88V116`} stroke="var(--text)" strokeWidth={1.6} />
            <text x={X + FULL} y={132} fontSize="12" textAnchor="middle">정격(100%)</text>
          </svg>
          <div className="fig-body">
            <Slider label="합성 부하" min={0} max={800} step={20} value={total} onChange={setTotal} format={(v) => `${v} kVA`} />
            <Slider label="B의 %Z" min={3} max={8} step={0.5} value={zb} onChange={setZb} format={(v) => `${v}%`} />
            <p className="fig-note">과부하 없이 걸 수 있는 가장 큰 부하는 <strong>{Math.floor(max + 1e-9)} kVA</strong>다. {zb === A.z ? '%Z가 같아 두 대가 함께 100%가 되고, 용량의 합 800 kVA를 다 쓴다.' : `%Z가 작은 ${zb < A.z ? 'B' : 'A'}가 먼저 정격에 닿는다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
