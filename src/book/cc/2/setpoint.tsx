import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { target, targets } from './heating.math';

const s = makeScale({ x0: 38, x1: 336, y0: 28, y1: 165 }, [0, 10], [0, 8]);

/** 같은 위치 제어에서도 지령의 출처와 시간표에 따라 분류가 달라진다. */
export default function Setpoint() {
  const [mode, setMode] = useState(1);
  const [sample, setSample] = useState(1);
  const position = (t: number) => target(mode, t);
  return (
    <FigFrame title="이송대에 줄 위치 지령">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 202" role="img" aria-label="연속 위치 지령과 일정한 간격으로 읽은 표본">
            <Axes s={s} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 2, 4, 6, 8]} xLabel="시간 (s)" yLabel="위치 (cm)" />
            <path d={s.path(position, 0, 10, 300)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
            {Array.from({ length: 10 / sample + 1 }, (_, i) => {
              const t = i * sample;
              return <circle key={i} cx={s.x(t)} cy={s.y(position(t))} r={4} fill="var(--ph-a)" />;
            })}
          </svg>
          <p className="legend-row"><span><i style={{ background: 'var(--accent)' }} />연속 지령</span><span><i style={{ background: 'var(--ph-a)' }} />표본</span></p>
          <Seg label="목표값" options={targets.map((label, value) => ({ label, value }))} value={mode} onChange={setMode} />
          <Seg label="표본 간격" options={[0.5, 1, 2].map(value => ({ label: value + ' s', value }))} value={sample} onChange={setSample} />
          <p className="fig-note">{['4 cm 자리에 붙든다.', '2초에 출발해 6초에 멈추도록 미리 정했다.', '다른 축에서 그때그때 받은 지령을 나중에 모아 그렸다.'][mode]}</p>
        </div>
      )}
    </FigFrame>
  );
}
