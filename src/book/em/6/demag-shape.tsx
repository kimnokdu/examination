import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { demagFactor, inside } from './demag.math';

const MUS = [10, 100, 1000].map((v) => ({ value: v, label: `μs=${v}` }));
/** 외부 자계의 화살표 길이 */
const L = 180;

/** 가로 화살표. len 이 음수면 왼쪽을 향하고, 짧으면 촉만 줄인다 */
function Bar({ x, y, len, color, dash }: { x: number; y: number; len: number; color: string; dash?: boolean }) {
  if (Math.abs(len) < 1) return <circle cx={x} cy={y} r={3} fill={color} stroke="none" />;
  const head = Math.min(13, Math.abs(len));
  const end = x + len;
  const back = end - Math.sign(len) * head;
  return (
    <g>
      <path d={`M${x} ${y}H${back.toFixed(1)}`} stroke={color} strokeWidth={4} strokeDasharray={dash ? '7 4' : undefined} fill="none" />
      <path d={`M${end.toFixed(1)} ${y}L${back.toFixed(1)} ${y - 7}V${y + 7}Z`} fill={color} stroke="none" />
    </g>
  );
}

/** 자계 방향으로 길수록 감자력이 작아 잘 자화되고, 납작할수록 속의 자계가 거의 지워진다 */
export default function DemagShape() {
  const [s, setS] = useState(0);
  const [mus, setMus] = useState(100);
  const m = 10 ** s;
  const n = demagFactor(m);
  const { h, back, j } = inside(n, mus);
  // 길이의 비를 그대로 그린다
  const rx = Math.min(140, 56 * m);
  const ry = rx / m;
  const pct = (v: number) => (v * 100 >= 9.95 ? `${Math.round(v * 100)}%` : `${(v * 100).toPrecision(2)}%`);
  // 두 비율은 더해서 100% 가 되게 적는다
  const inner = pct(h);
  const digits = inner.slice(0, -1).split('.')[1]?.length ?? 0;
  const against = `${(100 - parseFloat(inner)).toFixed(digits)}%`;
  const shape = Math.abs(s) < 0.05 ? '구' : s > 0 ? `긴 모양(길이/지름 ${m.toFixed(1)})` : `납작한 모양(두께/지름 ${m.toFixed(2)})`;
  return (
    <FigFrame title="모양과 감자력">
      {() => (
        <div className="fig-body">
          <Seg label="비투자율" options={MUS} value={mus} onChange={setMus} />
          <svg className="viz-svg" viewBox="0 0 360 262" role="img" aria-label="외부 자계 속의 타원체와 속의 자계">
            <text x={14} y={16} fontSize="12" fill="var(--text)">{shape}</text>
            <ellipse cx={180} cy={84} rx={rx} ry={ry} fill="var(--muted)" fillOpacity={0.25} stroke="var(--text)" strokeWidth={1.4} />
            <g fontSize="12" fill="var(--text)">
              <text x={14} y={166} fill="var(--ph-b)">외부 H₀</text>
              <text x={14} y={196} fill="var(--ph-c)">감자력 H′</text>
              <text x={14} y={226} fill="var(--ph-b)">속의 H</text>
              <text x={346} y={166} textAnchor="end">100%</text>
              <text x={346} y={196} textAnchor="end">{against}</text>
              <text x={346} y={226} textAnchor="end">{inner}</text>
            </g>
            <Bar x={100} y={162} len={L} color="var(--ph-b)" />
            <Bar x={100 + L} y={192} len={-L * back} color="var(--ph-c)" dash />
            <Bar x={100} y={222} len={L * h} color="var(--ph-b)" />
            <text x={14} y={254} fontSize="12" fill="var(--text)">{`감자율 N = ${n.toFixed(3)}`}</text>
            <text x={346} y={254} textAnchor="end" fontSize="12" fill="var(--text)">{`J = ${j < 10 ? j.toFixed(2) : Math.round(j)} × μ₀H₀`}</text>
          </svg>
          <Slider label="모양" min={-1.3} max={1.3} step={0.1} value={s} onChange={setS} format={(v) => (Math.abs(v) < 0.05 ? '구' : v > 0 ? '길게' : '납작')} />
          <p className="fig-note">자계는 왼쪽에서 오른쪽이다. 모양은 회전타원체이고 길이와 지름의 비를 그대로 그렸다. 화살표의 길이가 크기다.</p>
        </div>
      )}
    </FigFrame>
  );
}
