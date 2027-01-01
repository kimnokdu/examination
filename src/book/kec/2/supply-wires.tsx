import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Line } from './parts/Line';
import { voltages, WIRES, type Name, type Scheme } from './supply.math';

const OPTIONS = [
  { value: '1p2w', label: '단상 2선식' }, { value: '1p3w', label: '단상 3선식' },
  { value: '3p3w', label: '3상 3선식' }, { value: '3p4w', label: '3상 4선식' },
] as const;
/** 결선에서 코일이 잇는 두 끝. 'O' 는 선을 내지 않는 Y 의 가운데 */
const COILS: Record<Scheme, readonly (readonly [Name | 'O', Name | 'O'])[]> = {
  '1p2w': [['N', 'L1']],
  '1p3w': [['N', 'L1'], ['L2', 'N']],
  '3p3w': [['L1', 'L2'], ['L2', 'L3'], ['L3', 'L1']],
  '3p4w': [['N', 'L1'], ['N', 'L2'], ['N', 'L3']],
};
/** 두 점 사이의 코일. 결선마다 길이가 달라도 고리의 크기는 같게 한다 */
function Coil({ from: [x0, y0], to: [x1, y1] }: { from: [number, number]; to: [number, number] }) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(3, Math.floor((len - 10) / 9));
  const lead = (len - 9 * n) / 2;
  return (
    <g transform={`translate(${x0} ${y0}) rotate(${(Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI})`}>
      <path d={`M0 0L${lead} 0${'a4.5 4.5 0 0 1 9 0'.repeat(n)}L${len} 0`} fill="none" stroke="currentColor" strokeWidth={1.8} />
    </g>
  );
}
/** 그림에서 1 V 의 길이 */
const S = 0.3;
const ROW: Record<Name, number> = { L1: 28, L2: 68, L3: 108, N: 148 };

/** 배전방식을 고르면 몇 가닥으로 어떤 전압을 얻는지 보인다. 결선도에서 두 끝 사이의 거리가 그 전압이다 */
export default function SupplyWires() {
  const [scheme, setScheme] = useState<Scheme>('3p4w');
  const wires = WIRES[scheme];
  // 단상 2선식은 코일이 왼쪽으로 치우치지 않게 가운데로 옮긴다
  const cx = scheme === '1p2w' ? 40 : 82;
  const at = (n: Name | 'O'): [number, number] => {
    const v = wires.find((w) => w.name === n)?.v ?? [0, 0];
    return [cx + S * v[0], 90 - S * v[1]];
  };
  const rows = voltages(scheme);
  return (
    <FigFrame title="저압 배전방식과 얻는 전압">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label="전원의 결선과 배전선의 가닥">
            {COILS[scheme].map(([a, b]) => <Coil key={a + b} from={at(a)} to={at(b)} />)}
            {wires.map((w) => {
              const [x, y] = at(w.name);
              const [dx, dy] = w.name === 'L1' && scheme === '3p3w' ? [17, 5] : w.name === 'N' ? (scheme === '3p4w' ? [8, 18] : [0, 20]) : w.name === 'L2' && scheme !== '1p3w' ? [-16, 5] : [0, -11];
              return (
                <g key={w.name}>
                  <circle cx={x} cy={y} r={5} fill={`var(--wire-${{ L1: 'brown', L2: 'black', L3: 'gray', N: 'blue' }[w.name]})`} stroke="var(--muted)" strokeWidth={1.2} />
                  <text x={x + dx} y={y + dy} fontSize="13" textAnchor="middle" fill="var(--text)">{w.name}</text>
                </g>
              );
            })}
            <text x={82} y={178} fontSize="12" textAnchor="middle" fill="var(--muted)">전원의 결선</text>
            {wires.map((w) => (
              <g key={w.name}>
                <Line kind={w.name} d={`M196 ${ROW[w.name]}H318`} width={4} />
                <text x={332} y={ROW[w.name] + 5} fontSize="14" fill="var(--text)">{w.name}</text>
              </g>
            ))}
            <text x={257} y={178} fontSize="12" textAnchor="middle" fill="var(--muted)">{`배전선 ${wires.length}가닥`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="배전방식" options={OPTIONS} value={scheme} onChange={setScheme} />
            <p className="fig-note" style={{ minHeight: '3.4em' }}>
              {rows.map((r, i) => <span key={r.volt}>{i > 0 && <br />}<b>{r.volt} V</b> : {r.pairs.join(', ')}</span>)}
            </p>
            <p className="fig-note">전압은 흔히 쓰는 보기 값이다. 결선도의 두 점이 멀수록 그 사이의 전압이 크다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
