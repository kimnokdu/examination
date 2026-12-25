import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { ARRANGEMENTS, leakageEnergy, mmfProfile, peakMmf } from './winding-leakage.math';

const [X0, X1, ZERO, UNIT] = [24, 336, 148, 66];
const x = (u: number) => X0 + u * (X1 - X0);

/** 저압(안쪽)과 고압을 나누어 번갈아 감으면 누설이 주는 것 */
export default function WindingLeakage() {
  const [n, setN] = useState<1 | 2 | 4>(1);
  const list = ARRANGEMENTS[n];
  const pts = mmfProfile(list);
  const line = pts.map(([u, f], i) => `${i ? 'L' : 'M'}${x(u).toFixed(1)} ${(ZERO - f * UNIT).toFixed(1)}`).join('');
  const ratio = Math.round(leakageEnergy(ARRANGEMENTS[1]) / leakageEnergy(list));
  return (
    <FigFrame title="나누어 번갈아 감기와 누설자속">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label={`권선을 ${list.length}덩어리로 놓은 창의 단면과, 자리에 따른 누설 기자력`}>
            {list.map((s, i) => {
              const [a, b] = [x(pts[i][0]), x(pts[i + 1][0])];
              const color = s.side === 'p' ? 'var(--accent)' : 'var(--m-copper)';
              return (
                <g key={i}>
                  <rect x={a + 1} y={24} width={b - a - 2} height={40} fill={color} fillOpacity={0.28} stroke={color} strokeWidth={1.6} />
                  <text x={(a + b) / 2} y={49} fontSize="13" textAnchor="middle">{s.side === 'p' ? '저압' : '고압'}</text>
                </g>
              );
            })}
            <text x={X0} y={15} fontSize="12" fill="var(--muted)">철심 쪽</text>
            <text x={X1} y={15} fontSize="12" textAnchor="end" fill="var(--muted)">바깥쪽</text>
            <line x1={X0} y1={ZERO} x2={X1} y2={ZERO} stroke="var(--line)" strokeWidth={1.4} />
            {[1, -1].map((v) => <line key={v} x1={X0} y1={ZERO - v * UNIT} x2={X1} y2={ZERO - v * UNIT} stroke="var(--line)" strokeDasharray="4 4" />)}
            <path d={`${line}L${x(1)} ${ZERO}Z`} fill="var(--ph-b)" fillOpacity={0.22} />
            <path d={line} fill="none" stroke="var(--ph-b)" strokeWidth={2.4} />
            <text x={X1} y={ZERO - UNIT - 4} fontSize="12" textAnchor="end" fill="var(--muted)">+NI</text>
            <text x={X1} y={ZERO + UNIT - 4} fontSize="12" textAnchor="end" fill="var(--muted)">−NI</text>
            <text x={X0} y={ZERO - UNIT - 4} fontSize="12" fill="var(--ph-b)">누설 자계의 세기(기자력)</text>
          </svg>
          <div className="fig-body">
            <Seg label="감는 방법" options={[{ value: 1, label: '나누지 않음' }, { value: 2, label: '저압을 둘로' }, { value: 4, label: '더 잘게' }]} value={n} onChange={setN} />
            <p className="fig-note" aria-live="polite">누설 자계의 최댓값 <strong>{peakMmf(list) === 1 ? '기준' : `1/${n}`}</strong>, 누설리액턴스 <strong>{ratio === 1 ? '기준' : `약 1/${ratio}`}</strong>. 권선 사이의 틈을 무시한 값이라 실제로는 이보다 덜 준다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
