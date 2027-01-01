import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Block, Signal, Sum } from './parts/diagram';
import { room } from './heating.math';

const s = makeScale({ x0: 36, x1: 335, y0: 25, y1: 126 }, [0, 32], [13, 21]);
const time = (q: number) => 32 * q;

/** 열손실이 늘었을 때 실온을 되돌려야 히터가 더 많은 열을 낸다. */
export default function Heating() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  useTime(clock);
  const [gain, setGain] = useState(200);
  const t = time(clock.phase);
  const { temperature, power } = room(t, gain);
  return (
    <FigFrame title="방이 식으면 히터가 어떻게 움직일까" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 155" role="img" aria-label="설정에서 방까지 가는 길과 온도계에서 비교점으로 돌아오는 길">
            <Txt x={32} y={32}>설정</Txt>
            <Signal pts={[[9, 50], [gain ? 53 : 102, 50]]} />
            {gain ? <>
              <Sum x={62} y={50} />
              <Txt x={48} y={67}>+</Txt>
              <Txt x={75} y={74}>−</Txt>
              <Signal pts={[[71, 50], [102, 50]]} />
              <Signal pts={[[308, 65], [308, 117], [221, 117]]} />
              <Block x={183} y={117} w={76} num="온도계" color="var(--ph-c)" />
              <Signal pts={[[145, 117], [62, 117], [62, 59]]} />
              <Txt x={183} y={148} color="var(--ph-c)">{temperature.toFixed(2) + ' °C'}</Txt>
            </> : null}
            <Block x={132} y={50} w={60} num="조절기" color="var(--accent)" />
            <Signal pts={[[162, 50], [190, 50]]} />
            <Block x={217} y={50} w={54} num="히터" color="var(--ph-a)" />
            <Signal pts={[[244, 50], [278, 50]]} />
            <Txt x={217} y={84} color="var(--ph-a)">{Math.round(power) + ' W'}</Txt>
            <Block x={308} y={50} w={60} num="방" color="var(--ph-b)" />
            <Txt x={308} y={21} color="var(--ph-b)">{temperature.toFixed(2) + ' °C'}</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 162" role="img" aria-label="2분부터 열손실이 늘 때 실온의 변화">
            <Axes s={s} xTicks={[0, 8, 16, 24, 32]} yTicks={[14, 16, 18, 20]} xLabel="시간 (분)" yLabel="실온 (°C)" />
            <path d={`M${s.x(2)} 25V126`} stroke="var(--muted)" strokeDasharray="3 3" />
            <path d={s.path(x => room(x, gain).temperature)} fill="none" stroke="var(--ph-b)" strokeWidth={2.5} />
            <circle cx={s.x(t)} cy={s.y(temperature)} r={5} fill="var(--ph-b)" />
          </svg>
          <TimeBar clock={clock} label="시간" format={q => time(q).toFixed(1) + '분'} />
          <Seg label="제어" options={[{ value: 0, label: '개루프' }, { value: 200, label: '폐루프' }]} value={gain} onChange={setGain} />
          <p className="fig-note">화살표는 신호 방향만 나타낸다. 점선은 열손실이 늘어난 때다. 32분을 12초로 줄였다.</p>
        </div>
      )}
    </FigFrame>
  );
}
