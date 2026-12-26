import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { arcPath } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { OUTER, PAIR, shieldOf } from './lightning.math';

const M = 18;
const [CX, LOW, GROUND] = [180, 204, 244];
const x = (m: number) => CX + m * M;
const PHASES = [['a', -OUTER], ['b', 0], ['c', OUTER]] as const;

/** 가공지선을 높이거나 두 가닥으로 하면 차폐각이 작아진다 */
export default function ShieldAngle() {
  const [h, setH] = useState(6);
  const [wires, setWires] = useState<1 | 2>(1);
  const top = LOW - h * M;
  const gw = wires === 1 ? [0] : [-PAIR, PAIR];
  const angle = shieldOf(wires, h);
  const out = gw[gw.length - 1];
  return (
    <FigFrame title="가공지선의 차폐각">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 262" role="img" aria-label="가공지선에서 바깥 전선을 잇는 선과 수직선 사이의 차폐각">
            <polygon points={`${x(-OUTER)},${LOW} ${x(gw[0])},${top} ${x(out)},${top} ${x(OUTER)},${LOW}`} fill="var(--ok)" opacity={0.14} stroke="none" />
            <line x1={14} y1={GROUND} x2={346} y2={GROUND} stroke="var(--text)" strokeWidth={1.4} />
            <line x1={x(-OUTER)} y1={LOW} x2={x(OUTER)} y2={LOW} stroke="var(--muted)" strokeWidth={1.4} />
            {[[gw[0], -OUTER], [out, OUTER]].map(([g, c], i) => <line key={i} x1={x(g)} y1={top} x2={x(c)} y2={LOW} stroke="var(--text)" strokeWidth={1.6} strokeDasharray="6 4" />)}
            <line x1={x(out)} y1={top} x2={x(out)} y2={LOW} stroke="var(--text)" strokeWidth={1.2} strokeDasharray="2 3" />
            <path d={arcPath(x(out), top, 34, -90, -90 + angle)} fill="none" stroke="var(--text)" strokeWidth={2} />
            {gw.map((g) => <circle key={g} cx={x(g)} cy={top} r={4.5} fill="var(--text)" />)}
            {PHASES.map(([name, m]) => (
              <g key={name}>
                <circle cx={x(m)} cy={LOW} r={6} fill={`var(--ph-${name})`} />
                <text x={x(m)} y={LOW + 22} fontSize="13" textAnchor="middle" fill={`var(--ph-${name})`}>{`${name}상`}</text>
              </g>
            ))}
            <text x={x(gw[0]) - 10} y={top + 4} fontSize="12" textAnchor="end" fill="var(--text)">가공지선</text>
            <text x={352} y={top + 18} fontSize="13" textAnchor="end" fill="var(--text)">{`차폐각 θ = ${angle.toFixed(1)}°`}</text>
            <text x={14} y={258} fontSize="11" fill="var(--muted)">바깥 전선은 가운데에서 5 m</text>
          </svg>
          <Seg label="가공지선의 가닥 수" options={[{ value: 1, label: '1가닥(1조)' }, { value: 2, label: '2가닥(2조)' }] as const} value={wires} onChange={setWires} />
          <Slider label="전선 위 높이" min={4} max={10} step={0.5} value={h} onChange={setH} format={(v) => `${v} m`} />
          <p className="fig-note">{wires === 1 ? '한 가닥은 높여야 각이 작아진다.' : '두 가닥은 바깥 전선에 더 가까이 놓여 같은 높이에서 각이 훨씬 작다.'} 땅까지의 거리는 줄여 그렸다.</p>
        </div>
      )}
    </FigFrame>
  );
}
