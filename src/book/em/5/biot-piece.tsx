import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { arcPath } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { piece, size } from './current.math';

/** 조각의 자리 s [m], 점까지의 거리 1 m, 전류 10 A, 조각의 길이 1 cm */
const dH = (s: number) => size(piece(10, [0.01, 0, 0], [s, 0, 0], [0, 1, 0])) * 1000;
const [CX, WY, M] = [180, 124, 70];
const PY = WY - M;
const s = makeScale({ x0: CX - 2 * M, x1: CX + 2 * M, y0: 22, y1: 96 }, [-2, 2], [0, 8]);

/** 전류 조각은 가까울수록, 그리고 점을 옆으로 바라볼수록 자계를 크게 만든다 */
export default function BiotPiece() {
  const [at, setAt] = useState(-1);
  const r = Math.hypot(at, 1);
  const theta = (Math.atan2(1, -at) * 180) / Math.PI;
  const x = CX + at * M;
  const side = at > 0 ? 1 : -1;
  return (
    <FigFrame title="전류 조각 하나가 만드는 자계">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 160" role="img" aria-label="오른쪽으로 전류가 흐르는 도선의 조각 하나와 도선에서 1 m 떨어진 점 P">
            <path d={`M12 ${WY}H340`} stroke="var(--m-copper)" strokeWidth={5} fill="none" />
            <path d={`M352 ${WY}L338 ${WY - 8}V${WY + 8}Z`} fill="var(--flow)" />
            <text x={350} y={20} fontSize="12" textAnchor="end" fill="var(--flow)">전류 10 A, 오른쪽으로</text>
            {Math.abs(at) > 0.35 && <path d={`M${CX} ${PY + 9}V${WY - 4}`} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="3 3" fill="none" />}
            {Math.abs(at) > 0.85 && <text x={CX - side * 6} y={WY - 22} fontSize="12" textAnchor={side > 0 ? 'end' : 'start'} fill="var(--muted)">1 m</text>}
            <path d={`M${x} ${WY}L${CX} ${PY}`} stroke="var(--text)" strokeWidth={1.6} fill="none" />
            <text x={(x + CX) / 2 + side * 9} y={(WY + PY) / 2 - 2} fontSize="12" textAnchor={side > 0 ? 'start' : 'end'} fill="var(--text)">{`r = ${r.toFixed(2)} m`}</text>
            <path d={arcPath(x, WY, 20, 0, theta)} fill="none" stroke="var(--ph-a)" strokeWidth={2} />
            <rect x={x - 7} y={WY - 5} width={14} height={10} rx={2} fill="var(--ph-a)" />
            <text x={x} y={WY + 24} fontSize="12" textAnchor="middle" fill="var(--ph-a)">{`조각, θ = ${Math.round(theta)}°`}</text>
            <circle cx={CX} cy={PY} r={8} fill="var(--surface)" stroke="var(--ph-b)" strokeWidth={2} />
            <circle cx={CX} cy={PY} r={2.8} fill="var(--ph-b)" />
            <text x={CX} y={PY - 28} fontSize="12" textAnchor="middle" fill="var(--text)">점 P</text>
            <text x={CX} y={PY - 13} fontSize="12" textAnchor="middle" fill="var(--ph-b)">자계는 화면 앞쪽</text>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 130" role="img" aria-label="조각의 자리에 따라 점 P에 만드는 자계의 크기">
            <Axes s={s} xTicks={[-2, -1, 0, 1, 2]} yTicks={[0, 4, 8]} yLabel="1 cm 조각의 자계 dH [mAT/m]" xLabel="조각의 자리 [m]" />
            <path d={s.path(dH)} fill="none" stroke="var(--ph-b)" strokeWidth={2.4} />
            <path d={`M${s.x(at)} ${s.y(0)}V${s.y(dH(at))}`} stroke="var(--ph-a)" strokeWidth={3} fill="none" />
            <circle cx={s.x(at)} cy={s.y(dH(at))} r={4.5} fill="var(--ph-a)" />
          </svg>
          <Slider label="조각의 자리" min={-2} max={2} step={0.1} value={at} onChange={setAt} format={(v) => `${v === 0 ? '0' : v.toFixed(1).replace('-', '−')} m`} />
          <p className="fig-note">이 조각이 만드는 자계는 <strong>{dH(at).toFixed(2)} mAT/m</strong>다. 1 mAT/m는 1천분의 1 AT/m다. {Math.abs(at) < 0.05 ? '점 P의 바로 아래라 거리가 가장 짧고 θ가 90°다. 자계가 가장 크다.' : '점 P의 바로 아래에서 멀어질수록 r은 커지고 sin θ는 작아져 자계가 빠르게 준다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
