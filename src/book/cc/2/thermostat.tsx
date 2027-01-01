import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { heaterOn, switchAt } from './heating.math';

const s = makeScale({ x0: 48, x1: 336, y0: 28, y1: 152 }, [17.8, 22.2], [-0.2, 1.2]);

/** 같은 실온이라도 어느 쪽에서 왔는지에 따라 히터 상태가 달라진다. */
export default function Thermostat() {
  const [temp, setTemp] = useState(20);
  const [direction, setDirection] = useState(1);
  const rising = direction === 1;
  const on = heaterOn(temp, rising);
  const color = rising ? 'var(--ph-a)' : 'var(--accent)';
  return (
    <FigFrame title="실온이 오를 때와 내릴 때의 스위치">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 188" role="img" aria-label="실온이 올라가면 21도에서 끄고 내려가면 19도에서 켠다">
            <Axes s={s} xTicks={[18, 19, 20, 21, 22]} yTicks={[0, 1]} fmtY={v => v ? '켜짐' : '꺼짐'} xLabel="실온 (°C)" yLabel="히터" />
            {[!rising, rising].map(up => (
              <path key={String(up)} d={`M${s.x(18)} ${s.y(1)}H${s.x(switchAt(up))}V${s.y(0)}H${s.x(22)}`} fill="none"
                stroke={up === rising ? color : 'var(--muted)'} strokeWidth={up === rising ? 3 : 1.5} strokeDasharray={up === rising ? undefined : '4 4'} />
            ))}
            <circle cx={s.x(temp)} cy={s.y(Number(on))} r={6} fill={color} stroke="var(--surface)" strokeWidth={2} />
          </svg>
          <Seg label="실온 변화" options={[{ value: 1, label: '올라갈 때' }, { value: 0, label: '내려갈 때' }]} value={direction} onChange={setDirection} />
          <Slider label="실온" min={18} max={22} step={0.5} value={temp} onChange={setTemp} format={v => v + ' °C'} />
          <p className="fig-note">실선은 선택한 방향, 점선은 반대 방향이다. 지금 히터는 {on ? '켜져 있다' : '꺼져 있다'}.</p>
        </div>
      )}
    </FigFrame>
  );
}
