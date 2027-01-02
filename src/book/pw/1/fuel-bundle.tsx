import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { lattice } from './reactor.math';

/** 제어봉은 연료봉과 별도의 안내관을 드나들고 물은 피복관 밖으로 흐른다. */
export default function FuelBundle() {
  const [inside, set] = useState(true);
  const water = 'var(--pole-s)',
    fuel = 'var(--ph-a)',
    tube = 'var(--muted)',
    rod = 'var(--ph-c)';
  return (
    <FigFrame title="가압수형 연료집합체를 가로로 자르면">
      {() => (
        <div className="fig-body">
          <Seg
            label="제어봉 위치"
            value={inside}
            onChange={set}
            options={[
              { value: true, label: '넣음' },
              { value: false, label: '뺌' },
            ]}
          />
          <svg
            className="viz-svg"
            viewBox="0 0 360 226"
            role="img"
            aria-label="가운데 안내관과 이를 둘러싼 여덟 연료봉, 그 사이의 물"
          >
            <rect x={18} y={10} width={204} height={204} rx={8} fill={water} fillOpacity={0.18} />
            {lattice.map(({ x, y, guide }, i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={23} stroke={guide ? 'var(--ph-b)' : tube} strokeWidth={4} fill={guide ? 'none' : 'var(--surface)'} />
                {(!guide || inside) && <circle cx={x} cy={y} r={18} fill={guide ? rod : fuel} />}
              </g>
            ))}
            {[
              [fuel, '소결체'],
              [tube, '피복관'],
              [water, '물'],
              ['var(--ph-b)', '안내관'],
              [rod, '제어봉'],
            ].map(
              ([color, name], i) =>
                (inside || i !== 4) && (
                  <g key={name}>
                    <circle
                      cx={248}
                      cy={40 + i * 36}
                      r={7}
                      stroke={color}
                      strokeWidth={3}
                      fill={i === 1 || i === 3 ? 'none' : color}
                    />
                    <text x={265} y={45 + i * 36} fontSize={14} fill={color}>
                      {name}
                    </text>
                  </g>
                ),
            )}
          </svg>
          <p className="fig-note">
            {inside ? '가운데 제어봉이 중성자를 흡수한다.' : '제어봉을 빼도 가운데 안내관과 둘레의 연료봉은 남는다.'} 소결체와
            피복관 사이의 빈 틈은 물이 아니라 기체다. 배열 일부만 본 모형이고 틈과 관 두께를 키웠다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
