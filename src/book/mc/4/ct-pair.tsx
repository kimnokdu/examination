import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { Nodes, Round, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { meterPhasor, polar, size, type Join } from './instrument.math';

const RATIO = 100 / 5;
const UNIT = 42;
const HV = [{ x: 30, n: 'a', c: 'var(--ph-a)' }, { x: 62, n: 'b', c: 'var(--ph-b)' }, { x: 94, n: 'c', c: 'var(--ph-c)' }];

function Ct({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth={2}>
      <ellipse cx={x} cy={y + 12} rx={9} ry={4} />
      <path d={`M${x + 12} ${y}a4 4 0 0 1 0 8a4 4 0 0 1 0 8a4 4 0 0 1 0 8`} />
      <circle cx={x + 20} cy={y - 6} r={2} fill={color} />
    </g>
  );
}

function Picture({ clock, join, amp }: { clock: Clock; join: Join; amp: number }) {
  useTime(clock);
  const turn = clock.phase * 360;
  const [cx, cy] = [270, 92];
  const sum = meterPhasor(join);
  const sumDeg = (Math.atan2(sum[1], sum[0]) * 180) / Math.PI;
  const len = UNIT * (0.5 + 0.5 * amp / 5);
  const phasor = (r: number, deg: number, color: string, name: string, dashed = false, width = 2.4) => {
    const [x, y] = polar(r, deg + turn);
    const [lx, ly] = polar(r + 12, deg + turn + (dashed ? 8 : 0));
    return (
      <g key={name}>
        <Arrow x1={cx} y1={cy} x2={cx + x} y2={cy - y} color={color} dashed={dashed} width={width} />
        <text x={cx + lx} y={cy - ly + 4} fontSize="12" textAnchor="middle" fill={color}>{svgSub(name)}</text>
      </g>
    );
  };
  return (
    <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label="a상과 c상에 단 CT 두 대의 2차와 전류계를 잇는 회로, 그리고 전류의 벡터">
      {HV.map((l) => <g key={l.n}><path d={`M${l.x} 20V170`} stroke={l.c} strokeWidth={4} /><Txt x={l.x} y={14} color={l.c}>{l.n}</Txt></g>)}
      <Ct x={30} y={46} color="var(--ph-a)" />
      <Ct x={94} y={98} color="var(--ph-c)" />
      <Wire pts={[[42, 46], [168, 46], [168, 79]]} />
      <Wire pts={[[42, 70], [138, 70], [138, 140], [168, 140], [168, 107]]} />
      {join === 'sum' ? <><Wire pts={[[106, 98], [122, 98], [122, 46]]} /><Wire pts={[[106, 122], [138, 122]]} /></>
        : <><Wire pts={[[106, 122], [122, 122], [122, 46]]} color="var(--accent)" width={2.2} /><Wire pts={[[106, 98], [138, 98]]} color="var(--accent)" width={2.2} /></>}
      <Nodes at={[[122, 46], [138, join === 'sum' ? 122 : 98]]} />
      <Round x={168} y={93} mark="A" />
      <Txt x={168} y={160} color="var(--accent)">{`${(amp * size(sum)).toFixed(2)} A`}</Txt>
      {phasor(len, 0, 'var(--ph-a)', 'I_a')}
      {phasor(len, 120, 'var(--ph-c)', 'I_c')}
      {join === 'cross' && phasor(len, 300, 'var(--ph-c)', '−I_c', true)}
      {phasor(len * size(sum), sumDeg, 'var(--accent)', 'I_A', false, 3.2)}
    </svg>
  );
}

/** CT 두 대를 그대로 모으면 전류계가 2차 전류를, 한 대를 뒤집어 모으면 그 √3배를 읽는다 */
export default function CtPair() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [join, setJoin] = useState<Join>('sum');
  const [line, setLine] = useState(60);
  const amp = line / RATIO;
  const read = (amp * size(meterPhasor(join))).toFixed(2);
  return (
    <FigFrame title="CT 두 대의 접속" host={host}>
      {() => (
        <>
          <Picture clock={clock} join={join} amp={amp} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Seg label="접속" options={[{ value: 'sum', label: '가동접속' }, { value: 'cross', label: '교차접속' }]} value={join} onChange={setJoin} />
            <Slider label="선전류" min={20} max={100} step={20} value={line} onChange={setLine} format={(v) => `${v} A`} />
            <p className="fig-note">CT는 100/5이고 2차 전류는 {amp.toFixed(2)} A다. 전류계는 {join === 'sum' ? <>두 전류의 합 <strong>{read} A</strong>를 읽는다. 크기가 2차 전류와 같다.</> : <>두 전류의 차 <strong>{read} A</strong>를 읽는다. 2차 전류의 √3배다.</>}</p>
            <p className="fig-note">코일 옆의 점은 같은 순간에 +가 되는 끝이다. 화살표는 전류가 커질수록 길어지지만 비례하지는 않고, 세 화살표끼리의 비는 맞다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
