import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { BASE_PF, currentRatio } from './voltage.math';

const s = makeScale({ x0: 36, x1: 348, y0: 24, y1: 176 }, [0, 2], [0, 2]);
const W = 46;

/** 전압을 올리거나 역률을 높이면 전류가 줄고, 손실은 그 제곱으로 줄어든다 */
export default function LossKnobs() {
  const [n, setN] = useState(1);
  const [pf, setPf] = useState(BASE_PF);
  // 화면의 두 수가 제곱으로 맞도록 전류를 먼저 반올림한다
  const i = Math.round(currentRatio(n, pf) * 1000) / 1000;
  const groups = [{ name: '전류', v: i, digits: 3, color: 'var(--flow)' }, { name: '선로 손실', v: Math.round(i * i * 100) / 100, digits: 2, color: 'var(--ph-a)' }];
  return (
    <FigFrame title="전압과 역률이 손실을 정한다">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 212" role="img" aria-label="처음을 1로 본 전류와 선로 손실의 막대">
            <Axes s={s} yTicks={[0, 0.5, 1, 1.5, 2]} />
            {groups.map((g, k) => {
              const cx = s.x(k + 0.5);
              return (
                <g key={g.name}>
                  {[{ v: 1, x: cx - W - 3, fill: 'var(--muted)' }, { v: g.v, x: cx + 3, fill: g.color }].map((b) => (
                    <g key={b.x}>
                      <rect x={b.x} y={s.y(b.v)} width={W} height={s.y(0) - s.y(b.v)} fill={b.fill} stroke="none" />
                      <text x={b.x + W / 2} y={s.y(b.v) - 5} fontSize="12" textAnchor="middle" fill={b.fill}>{b.v.toFixed(g.digits)}</text>
                    </g>
                  ))}
                  <text x={cx} y={196} fontSize="13" textAnchor="middle" fill="var(--text)">{g.name}</text>
                </g>
              );
            })}
          </svg>
          <Slider label="전압 배수 n" min={1} max={2} step={0.1} value={n} onChange={setN} format={(v) => `${v.toFixed(1)}배`} />
          <Slider label="역률" min={0.6} max={1} step={0.05} value={pf} onChange={setPf} format={(v) => v.toFixed(2)} />
          <p className="fig-note">왼쪽 막대는 처음(전압 1배, 역률 0.8), 오른쪽은 지금이다. 보내는 유효전력과 전선은 같다.</p>
        </div>
      )}
    </FigFrame>
  );
}
