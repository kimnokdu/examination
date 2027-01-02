import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { shares } from './disc.math';

/** 전선 쪽 용량을 넣으면 전압이 가장 작은 장이 철탑 바로 밑에서 안쪽으로 옮겨 간다 */
export default function StringVolts() {
  const [m, setM] = useState(2);
  const { percent, least, most } = shares(m / 100);
  return (
    <FigFrame title="애자 열 장의 전압 분담">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 264" role="img" aria-label={`철탑 쪽부터 센 애자 열 장의 전압 분담. ${least}번이 가장 작고 ${most}번이 가장 크다`}>
            <text x={12} y={16} fontSize={12} fill="var(--muted)">철탑 쪽</text>
            {percent.map((v, i) => {
              const y = 24 + i * 22;
              const mark = i + 1 === least ? '가장 작다' : i + 1 === most ? '가장 크다' : '';
              const color = mark ? 'var(--accent)' : 'var(--text)';
              return (
                <g key={i} fill={color} fontSize={13}>
                  <text x={44} y={y + 13} textAnchor="end">{i + 1}번</text>
                  <rect x={54} y={y + 1} width={v * 6} height={16} fill={mark ? 'var(--accent)' : 'var(--muted)'} />
                  <text x={60 + v * 6} y={y + 13}>{`${v.toFixed(1)}%${mark && ` ${mark}`}`}</text>
                </g>
              );
            })}
            <text x={12} y={258} fontSize={12} fill="var(--muted)">전선 쪽</text>
          </svg>
          <Slider label="전선 쪽 용량비" min={0} max={4} step={1} value={m} onChange={setM} format={(v) => `${v}%`} />
          <p className="fig-note">막대는 전체 전압에서 그 장이 맡는 몫이다. 용량비는 애자 한 장의 용량에 견준 값이고, 철탑 쪽 용량비는 10%로 두었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
