import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { cutShare } from './motional.math';

const [CX, CY, LEN, R] = [180, 122, 84, 13];
/** 90° 일 때의 기전력 [V]: 0.8 Wb/m², 0.5 m, 5 m/s */
const FULL = 0.8 * 0.5 * 5;

/** 자계를 가로지르는 속도의 몫만 기전력을 만든다 */
export default function CutAngle() {
  const [theta, setTheta] = useState(60);
  const share = Math.abs(cutShare(theta));
  const a = (theta * Math.PI) / 180;
  const [x, y] = [CX + LEN * Math.cos(a), CY - LEN * Math.sin(a)];
  const roomy = LEN * share > R + 12;
  const start = (k: number) => [CX + (R + 2) * Math.cos(a) * k, CY - (R + 2) * Math.sin(a) * k] as const;
  const e = FULL * share;
  return (
    <FigFrame title="자계와 비스듬히 움직이는 도체">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span><i style={{ background: 'var(--ph-b)' }} />자계</span><span><i style={{ background: 'var(--ph-c)' }} />속도(점선은 자계와 직각인 몫)</span></p>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="화면에 직각으로 놓인 도체가 자계와 각을 이루며 움직이는 그림">
            {[16, 58, 100, 144, 186].map((v) => <Arrow key={v} x1={12} y1={v} x2={348} y2={v} color="var(--ph-b)" width={1.4} head={9} />)}
            {theta > 0 && <path d={`M${CX + 40} ${CY} A40 40 0 0 0 ${CX + 40 * Math.cos(a)} ${CY - 40 * Math.sin(a)}`} fill="none" stroke="var(--text)" strokeWidth={1.6} />}
            {/* 직각인 몫이 도체의 반지름만 하면 화살표를 그릴 자리가 없다. 속도의 촉 아래에 같은 길이의 선으로 긋는다 */}
            {share > 0.05 && !roomy && <><line x1={CX} y1={CY} x2={x} y2={CY} stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 3" /><line x1={x} y1={CY} x2={x} y2={y} stroke="var(--ph-c)" strokeWidth={2} strokeDasharray="4 3" /></>}
            {roomy && <Arrow x1={CX} y1={CY - R - 2} x2={CX} y2={y} color="var(--ph-c)" width={2} dashed head={8} />}
            {theta !== 90 && roomy && <line x1={CX} y1={y} x2={x} y2={y} stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 3" />}
            <Arrow x1={start(1)[0]} y1={start(1)[1]} x2={x} y2={y} color="var(--ph-c)" width={3.4} head={12} />
            <circle cx={CX} cy={CY} r={R} fill="var(--surface)" stroke="var(--m-copper)" strokeWidth={3} />
            {share > 0.001 && <path d={`M${CX - 6} ${CY - 6} L${CX + 6} ${CY + 6} M${CX + 6} ${CY - 6} L${CX - 6} ${CY + 6}`} stroke="var(--accent)" strokeWidth={2.4} fill="none" />}
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 46" role="img" aria-label="기전력의 크기">
            <text x={14} y={12} fontSize="12" fill="var(--accent)">기전력</text>
            <rect x={14} y={20} width={332} height={14} rx={3} fill="none" stroke="var(--line)" />
            {share > 0.001 && <rect x={14} y={20} width={332 * share} height={14} rx={3} fill="var(--accent)" />}
          </svg>
          <Slider label="각 θ" min={0} max={180} step={10} value={theta} onChange={setTheta} format={(v) => `${v}°`} />
          <p className="fig-note">
            둥근 것은 화면에 직각으로 놓인 도체, 가는 호는 자계와 속도 사이의 각 θ다. 0.8 Wb/m², 0.5 m, 5 m/s일 때 기전력은 <strong>{e.toFixed(2)} V</strong>다. {share < 0.001 ? '자계를 따라 미끄러질 뿐 가로지르지 않는다.' : '×는 기전력이 화면 뒤쪽을 향한다는 표시다.'}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
