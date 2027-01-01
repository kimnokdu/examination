import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { compensation } from './condenser.math';

const sign = (q: number) => q === 0 ? '0' : (q > 0 ? '+' : '−') + Math.abs(q);

/** 조상기의 여자에 따라 전원이 맡는 무효전력이 줄거나 방향이 뒤집힌다. */
export default function Condenser() {
  const [e, set] = useState(1.4);
  const [q, load] = useState(600);
  const { machine, grid, kva } = compensation(e, q);
  return (
    <FigFrame title="무효전력을 더하면 전원에 얼마가 남을까">
      {() => <div className="fig-body">
        <svg className="viz-svg" viewBox="0 0 360 220" role="img" aria-label="왼쪽은 진상, 오른쪽은 지상인 무효전력 막대">
          <g fontSize={13} fill="var(--muted)">
            <text x={16} y={18}>진상 (−)</text>
            <text x={180} y={18} textAnchor="middle">0 kvar</text>
            <text x={344} y={18} textAnchor="end">지상 (+)</text>
          </g>
          <path d="M180 26 V212" stroke="var(--line)" strokeWidth={2} />
          {[q, machine, grid].map((v, i) => {
            const y = 48 + i * 62;
            const color = ['var(--ph-a)', 'var(--ph-b)', 'var(--accent)'][i];
            return <g key={i} fill={color}>
              <text x={16} y={y} fontSize={14}>{['부하', '조상기', '전원 부담'][i]}</text>
              <text x={344} y={y} fontSize={14} textAnchor="end">{sign(v)} kvar</text>
              <rect x={180 + Math.min(0, v / 9)} y={y + 9} width={Math.abs(v) / 9} height={15} rx={2} />
            </g>;
          })}
        </svg>
        <Slider label="역기전력 비" min={0.2} max={1.8} step={0.1} value={e} onChange={set} format={v => v.toFixed(1)} />
        <Slider label="부하 무효전력" min={-600} max={600} step={100} value={q} onChange={load} format={v => sign(v) + ' kvar'} />
        <p className="fig-note">{machine < 0 ? '과여자' : machine > 0 ? '부족여자' : '정상여자'}다. 전원은 800 kW를 보내며 피상전력은 약 {Math.round(kva)} kVA다. 손실을 무시하고 상전압을 기준으로 역기전력을 나타냈다.</p>
      </div>}
    </FigFrame>
  );
}
