import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { initial, muInitial, muMax, muR, SOFT } from './hyst.math';

const S = makeScale({ x0: 34, x1: 346, y0: 28, y1: 196 }, [0, SOFT.Hm], [0, 2]);
const TOP = muMax(SOFT);
const INIT = muInitial(SOFT);
const count = (v: number) => (Math.round(v / 100) * 100).toLocaleString('ko-KR');
/** 원점에서 기울기 μ 로 뻗은 선의 끝. 그래프의 위나 오른쪽에서 멈춘다 */
const end = (mu: number) => {
  const H = Math.min(SOFT.Hm, 2 / (mu * 4e-7 * Math.PI));
  return [H, mu * 4e-7 * Math.PI * H] as const;
};
const line = (mu: number) => { const [H, B] = end(mu); return `M${S.x(0)} ${S.y(0)}L${S.x(H).toFixed(1)} ${S.y(B).toFixed(1)}`; };

/** 원점과 곡선 위의 점을 이은 선의 기울기가 투자율이고, 자계에 따라 커졌다가 작아진다 */
export default function MagCurve() {
  const [H, setH] = useState(20);
  const B = initial(SOFT, H);
  const mu = muR(SOFT, H);
  const where = H < 0.6 * TOP.H ? '처음에는 곡선이 완만해 투자율이 작다.' : H < 1.5 * TOP.H ? '원점에서 그은 선이 곡선에 스치듯 접하는 언저리라 투자율이 가장 크다.' : '포화에 가까워 H를 키워도 B가 거의 늘지 않고 투자율이 준다.';
  return (
    <FigFrame title="자화곡선과 투자율">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="자계 H에 따른 자속밀도 B의 처음 자화곡선과, 원점에서 지금 점까지 이은 선">
            <Axes s={S} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 0.5, 1, 1.5, 2]} xLabel="H [AT/m]" yLabel="B [T]" />
            <path d={line(INIT)} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="2 3" fill="none" />
            <path d={line(TOP.mu)} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="7 4" fill="none" />
            <path d={S.path((h) => initial(SOFT, h))} stroke="var(--ph-b)" strokeWidth={2.6} fill="none" />
            <path d={`M${S.x(0)} ${S.y(0)}L${S.x(H)} ${S.y(B)}`} stroke="var(--accent)" strokeWidth={2.2} fill="none" />
            <circle cx={S.x(H)} cy={S.y(B)} r={5} fill="var(--accent)" />
            <g fontSize="12">
              <text x={S.x(122)} y={S.y(0.55)} fill="var(--muted)">점선: 처음 기울기</text>
              <text x={S.x(122)} y={S.y(0.32)} fill="var(--muted)">파선: 가장 가파른 선</text>
              <text x={S.x(150)} y={S.y(1.75)} fill="var(--ph-b)">자화곡선</text>
            </g>
          </svg>
          <Slider label="H [AT/m]" min={2} max={SOFT.Hm} step={1} value={H} onChange={setH} />
          <p className="fig-note">
            B = {B.toFixed(2)} T, 비투자율 B/(μ₀H)는 약 <strong>{count(mu)}</strong>이다. 초투자율은 약 {count(INIT)}, 최대는 약 {count(TOP.mu)}(H ≈ {Math.round(TOP.H)} AT/m)이다. 보기로 만든 모형 곡선이다. 실제 값은 재료마다 다르다.
          </p>
          <p className="fig-note">{where}</p>
        </div>
      )}
    </FigFrame>
  );
}
