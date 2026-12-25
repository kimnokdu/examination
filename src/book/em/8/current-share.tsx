import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { conduct, displace, ratio } from './displacement.math';

const [OX, OY, U] = [34, 142, 40]; // 원점과 전도전류의 길이
const s = makeScale({ x0: 40, x1: 340, y0: 24, y1: 112 }, [0, 360], [-3, 3]);

/** 주파수를 올리면 전도전류는 그대로인데 변위전류가 비례해 커지고, 늘 90° 앞선다 */
export default function CurrentShare() {
  const [f, setF] = useState(2);
  const k = ratio(f * 1e6);
  const delta = Math.round((Math.atan2(1, k) * 180) / Math.PI);
  return (
    <FigFrame title="전도전류와 변위전류의 몫">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label="전계를 기준으로 그린 전도전류밀도와 변위전류밀도, 그 합의 벡터">
            <Arrow x1={OX} y1={OY} x2={OX + 124} y2={OY} color="var(--ph-a)" width={1.4} head={9} />
            {k > 0.02 && <Arrow x1={OX} y1={OY} x2={OX + U} y2={OY - k * U} color="var(--text)" width={1.8} head={9} />}
            {k > 0.02 && <Arrow x1={OX} y1={OY} x2={OX} y2={OY - k * U} color="var(--flow)" width={3.4} head={11} dashed={k > 0.6} />}
            <Arrow x1={OX} y1={OY} x2={OX + U} y2={OY} color="var(--flow)" width={4} head={12} />
            <g fontSize="12">
              <text x={OX + 128} y={OY + 4} fill="var(--ph-a)">E</text>
              <text x={184} y={24} fill="var(--flow)">가로 화살표: 전도전류밀도</text>
              <text x={184} y={42} fill="var(--flow)">세로 화살표: 변위전류밀도</text>
              <text x={184} y={60} fill="var(--text)">{k > 0.02 ? '비스듬한 화살표: 둘의 합' : '합은 전도전류와 같다'}</text>
              <text x={184} y={86} fill="var(--muted)">변위전류 ÷ 전도전류</text>
              <text x={184} y={105} fontSize="16" fontWeight={700} fill="var(--text)">{k.toFixed(2)}</text>
              <text x={184} y={130} fill="var(--muted)">합과 세로축이 이루는 각</text>
              <text x={184} y={149} fontSize="16" fontWeight={700} fill="var(--text)">{`δ = ${delta}°`}</text>
              <text x={OX - 10} y={OY + 24} fill="var(--muted)">전계의 크기는 그대로 둔다</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 146" role="img" aria-label="한 주기 동안 두 전류밀도의 파형">
            <Axes s={s} xTicks={[0, 90, 180, 270, 360]} yTicks={[-3, 0, 3]} yLabel="전류밀도 (전도전류의 최댓값이 1)" xLabel="위상 [°]" />
            <path d={`M${s.x(0)} ${s.y(0)}H${s.x(360)}`} stroke="var(--muted)" strokeWidth={1} fill="none" />
            <path d={s.path(conduct)} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
            <path d={s.path((g) => displace(g, k))} fill="none" stroke="var(--flow)" strokeWidth={2} strokeDasharray="6 4" />
          </svg>
          <p className="legend-row"><span style={{ color: 'var(--flow)' }}>실선: 전도전류, 점선: 변위전류</span></p>
          <Slider label="주파수" min={0} max={6} step={0.25} value={f} onChange={setF} format={(v) => `${v} MHz`} />
          <p className="fig-note">{f === 0 ? '직류에서는 전속밀도가 변하지 않으므로 변위전류가 0이다. 파형은 주파수를 0에 아주 가깝게 한 때의 모습이다.' : k < 0.995 ? '전도전류가 더 크다. 도체에 가깝게 군다.' : k > 1.005 ? '변위전류가 더 크다. 유전체에 가깝게 군다.' : '두 전류의 크기가 같아지는 주파수다. 합은 전계보다 45° 앞선다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
