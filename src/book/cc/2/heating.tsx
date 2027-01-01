import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Arrow } from '../../../visuals/common/Arrow';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Signal, Sum, Takeoff } from './parts/diagram';
import { room } from './heating.math';

const s = makeScale({ x0: 36, x1: 335, y0: 25, y1: 126 }, [0, 32], [13, 21]);
const time = (q: number) => 32 * q;

const Y = 62;

/** 윗줄에 기기, 아랫줄에 제어계에서 맡은 구실을 적은 상자 */
function Part({ x, y, w, name, role, color }: { x: number; y: number; w: number; name: string; role: string; color: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 19} width={w} height={38} rx={4} fill="var(--surface)" stroke={color} strokeWidth={1.6} />
      <Txt x={x} y={y - 3} size={13} color={color}>{name}</Txt>
      <Txt x={x} y={y + 13}>{role}</Txt>
    </g>
  );
}

/** 열손실이 늘었을 때 실온을 되돌려야 히터가 더 많은 열을 낸다. */
export default function Heating() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  useTime(clock);
  const [gain, setGain] = useState(200);
  const t = time(clock.phase);
  const { temperature, power } = room(t, gain);
  const disturbed = t >= 2;
  return (
    <FigFrame title="방이 식으면 히터가 어떻게 움직일까" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 146" role="img" aria-label="기준입력에서 제어부, 조작부, 제어대상을 지나 제어량이 나오는 길. 폐루프에서는 검출부를 거쳐 비교부로 돌아온다">
            <Txt x={gain ? 26 : 59} y={48}>기준입력</Txt>
            <Txt x={18} y={gain ? 93 : 79} color="var(--muted)">20 °C</Txt>
            <Signal pts={[[4, Y], [gain ? 41 : 115, Y]]} />
            {gain ? <>
              <Txt x={50} y={31}>비교부</Txt>
              <Sum x={50} y={Y} />
              <Txt x={39} y={79}>+</Txt>
              <Txt x={62} y={84}>−</Txt>
              <Txt x={87} y={48}>동작신호</Txt>
              <Signal pts={[[59, Y], [115, Y]]} />
              <Takeoff x={339} y={Y} />
              <Signal pts={[[339, Y], [339, 122], [218, 122]]} />
              <Txt x={109} y={115}>궤환신호</Txt>
              <Signal pts={[[168, 122], [50, 122], [50, 71]]} />
              <Part x={193} y={122} w={50} name="온도계" role="검출부" color="var(--ph-c)" />
            </> : null}
            <path d="M115 39V33H215V39" fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            <Txt x={165} y={27}>제어요소</Txt>
            <Part x={137} y={Y} w={44} name="조절기" role="제어부" color="var(--accent)" />
            <Signal pts={[[159, Y], [171, Y]]} />
            <Part x={193} y={Y} w={44} name="히터" role="조작부" color="var(--ph-a)" />
            <Txt x={238} y={48}>조작량</Txt>
            <Signal pts={[[215, Y], [261, Y]]} />
            <Txt x={193} y={96} color="var(--ph-a)">{Math.round(power) + ' W'}</Txt>
            <Arrow x1={287.5} y1={8} x2={287.5} y2={43} width={disturbed ? 3 : 1.2} head={8} color={disturbed ? 'var(--text)' : 'var(--muted)'} />
            <Txt x={296} y={22} anchor="start" color={disturbed ? 'var(--text)' : 'var(--muted)'}>{disturbed ? '외란' : '외란 없음'}</Txt>
            <Part x={287.5} y={Y} w={53} name="방" role="제어대상" color="var(--ph-b)" />
            <Txt x={337} y={48}>제어량</Txt>
            <Signal pts={[[314, Y], [357, Y]]} />
            <Txt x={287.5} y={96} color="var(--ph-b)">{temperature.toFixed(2) + ' °C'}</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 162" role="img" aria-label="2분부터 열손실이 늘 때 실온의 변화">
            <Axes s={s} xTicks={[0, 8, 16, 24, 32]} yTicks={[14, 16, 18, 20]} xLabel="시간 (분)" yLabel="실온 (°C)" />
            <path d={`M${s.x(2)} 25V126`} stroke="var(--muted)" strokeDasharray="3 3" />
            <path d={s.path(x => room(x, gain).temperature)} fill="none" stroke="var(--ph-b)" strokeWidth={2.5} />
            <circle cx={s.x(t)} cy={s.y(temperature)} r={5} fill="var(--ph-b)" />
          </svg>
          <TimeBar clock={clock} label="시간" format={q => time(q).toFixed(1) + '분'} />
          <Seg label="제어" options={[{ value: 0, label: '개루프' }, { value: 200, label: '폐루프' }]} value={gain} onChange={setGain} />
          <p className="fig-note">화살표는 신호가 가는 방향만 나타낸다. 점선은 열손실이 늘어난 때이고, 이때부터 외란 화살표를 굵게 그렸다. 32분을 12초로 줄였다.</p>
        </div>
      )}
    </FigFrame>
  );
}
