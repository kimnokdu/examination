import { useId, useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { complex } from '../../cc/1/complex.math';
import { lineQ, loadQ, receivingCircle, receivingPoint } from './power-circle.math';

const X = complex(0, 50);
const C = receivingCircle(161, 154, X);
/** 가로세로가 같은 눈금 */
const K = 0.32;
const [OX, OY] = [48, 164];
const px = (p: number) => OX + p * K;
const py = (q: number) => OY - q * K;
const num = (v: number) => (Math.round(v) === 0 ? '0' : minus(Math.round(v)));

/** 운전점은 원 위에 있어야 하므로, 부하가 바라는 무효전력과의 세로 차이를 수전단의 조상설비가 메운다 */
export default function Compensator() {
  const [delta, setDelta] = useState(30);
  const [pf, setPf] = useState(0.8);
  const clip = useId();
  const p = receivingPoint(C, X, delta).re;
  const q = lineQ(C, p);
  const need = loadQ(p, pf);
  // 화면의 세 수가 그대로 빼지도록 먼저 반올림한다
  const qc = Math.round(need) - Math.round(q);
  const kind = qc > 0 ? '콘덴서' : qc < 0 ? '리액터' : '';
  const arc = Array.from({ length: 61 }, (_, i) => { const s = receivingPoint(C, X, i * 1.5 - 5); return `${i ? 'L' : 'M'}${px(s.re).toFixed(1)} ${py(s.im).toFixed(1)}`; }).join('');
  return (
    <FigFrame title="상차각과 조상용량">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 280" role="img" aria-label="원선도의 운전점과 부하 직선 사이의 세로 거리가 조상용량">
            <clipPath id={clip}><rect x={px(-40)} y={py(460)} width={px(520) - px(-40)} height={py(-290) - py(460)} /></clipPath>
            <line x1={px(-40)} y1={OY} x2={px(520)} y2={OY} stroke="var(--muted)" />
            <line x1={OX} y1={py(460)} x2={OX} y2={py(-290)} stroke="var(--muted)" />
            {[200, 400].map((v) => <line key={v} x1={px(v)} y1={OY - 3} x2={px(v)} y2={OY + 3} stroke="var(--muted)" />)}
            <g clipPath={`url(#${clip})`}>
              <path d={arc} fill="none" stroke="var(--text)" strokeWidth={2.4} />
              <line x1={px(0)} y1={py(0)} x2={px(460)} y2={py(loadQ(460, pf))} stroke="var(--muted)" strokeWidth={1.8} strokeDasharray="6 4" />
            </g>
            <line x1={px(p)} y1={OY} x2={px(p)} y2={py(q)} stroke="var(--line)" strokeDasharray="3 3" />
            <line x1={px(p)} y1={py(q)} x2={px(p)} y2={py(need)} stroke="var(--ph-c)" strokeWidth={4} />
            <circle cx={px(p)} cy={py(q)} r={5} fill="var(--text)" />
            <circle cx={px(p)} cy={py(need)} r={4.5} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} />
            {[200, 400].map((v) => <text key={v} x={px(v)} y={py(-290) + 15} fontSize="11" textAnchor="middle" fill="var(--muted)">{v}</text>)}
            {[-200, 200, 400].map((v) => <text key={v} x={OX - 5} y={py(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{minus(v)}</text>)}
            <text x={px(520)} y={OY - 6} fontSize="12" textAnchor="end" fill="var(--ph-a)">P</text>
            <text x={OX + 6} y={py(460) + 10} fontSize="12" fill="var(--ph-b)">Q</text>
            <g fontSize="12" fill="var(--text)">
              <text x={228} y={20} fill="var(--ph-a)">{`P = ${num(p)} MW`}</text>
              <text x={228} y={40} fill="var(--ph-b)">{`부하 Q = ${num(need)}`}</text>
              <text x={228} y={58} fill="var(--ph-b)">{`선로 Q = ${num(q)}`}</text>
              <text x={228} y={80} fill="var(--ph-c)" fontWeight={700}>{kind ? `${kind} ${num(Math.abs(qc))}` : '조상설비 0'}</text>
              <text x={228} y={98} fill="var(--muted)">단위 Mvar</text>
              <text x={228} y={224} fill="var(--muted)">{svgSub('점선: 부하 직선')}</text>
              <text x={228} y={242} fill="var(--muted)">원호: 원선도</text>
            </g>
          </svg>
          <div className="fig-body">
            <Slider label="상차각 δ" min={0} max={60} step={5} value={delta} onChange={setDelta} format={(v) => `${v}°`} />
            <Slider label="부하의 지상 역률" min={0.7} max={1} step={0.05} value={pf} onChange={(v) => setPf(Math.round(v * 100) / 100)} format={(v) => v.toFixed(2)} />
            <p className="fig-note">송전단 161 kV, 수전단 154 kV, X = 50 Ω, 저항 무시. 속이 빈 점이 부하, 채운 점이 선로가 주는 전력이다. 두 점 사이의 굵은 막대가 수전단에 달 조상용량이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
