import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { heaterNext, OFF_AT, ON_AT } from './heating.math';

const s = makeScale({ x0: 48, x1: 336, y0: 28, y1: 152 }, [17.8, 22.2], [-0.2, 1.2]);

/** 같은 실온이라도 마지막에 지난 문턱에 따라 히터 상태가 달라진다. */
export default function Thermostat() {
  const [temp, setTemp] = useState(20);
  const [on, setOn] = useState(true);
  const move = (v: number) => { setTemp(v); setOn(heaterNext(v, on)); };
  // 문턱 밖에서는 지나온 문턱이 하나로 정해지므로 가운데로 옮겨 견준다.
  const arrive = (from: boolean) => { setOn(from); if (temp <= ON_AT || temp >= OFF_AT) setTemp(20); };
  const color = on ? 'var(--ph-a)' : 'var(--accent)';
  return (
    <FigFrame title="켜는 온도와 끄는 온도가 다른 스위치">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 188" role="img" aria-label="실온이 올라가면 21도에서 끄고 내려가면 19도에서 켠다">
            <Axes s={s} xTicks={[18, 19, 20, 21, 22]} yTicks={[0, 1]} fmtY={v => v ? '켜짐' : '꺼짐'} xLabel="실온 (°C)" yLabel="히터" />
            {[!on, on].map(up => (
              <path key={String(up)} d={`M${s.x(18)} ${s.y(1)}H${s.x(up ? OFF_AT : ON_AT)}V${s.y(0)}H${s.x(22)}`} fill="none"
                stroke={up === on ? color : 'var(--muted)'} strokeWidth={up === on ? 3 : 1.5} strokeDasharray={up === on ? undefined : '4 4'} />
            ))}
            <circle cx={s.x(temp)} cy={s.y(Number(on))} r={6} fill={color} stroke="var(--surface)" strokeWidth={2} />
          </svg>
          <Seg label="지나온 문턱" options={[{ value: true, label: ON_AT + ' °C 이하에서 왔다' }, { value: false, label: OFF_AT + ' °C 이상에서 왔다' }]} value={on} onChange={arrive} />
          <Slider label="실온" min={18} max={22} step={0.5} value={temp} onChange={move} format={v => v + ' °C'} />
          <p className="fig-note">실선은 마지막에 {on ? '19 °C' : '21 °C'} 문턱을 지난 지금의 길, 점선은 다른 문턱을 지났을 때의 길이다. 히터는 {on ? '켜져 있다' : '꺼져 있다'}.</p>
        </div>
      )}
    </FigFrame>
  );
}
