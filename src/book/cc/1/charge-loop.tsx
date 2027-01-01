import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { loop } from './charge.math';

/** 도선의 양쪽에서 같은 전하량이 지나도 전위는 저항에서 내려간다. */
export default function ChargeLoop() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [e, setE] = useState(6);
  const { top, current, at } = loop(e, clock.phase);
  const wire = 'M60 41 V20 H300 V41 M300 68 V88 H60 V68';
  return <FigFrame title="한 바퀴의 전류와 전위" host={host}>{() => <>
    <svg className="viz-svg" viewBox="0 0 360 268" role="img" aria-label="왼쪽 전원에서 올라가 오른쪽 저항에서 내려오는 전위">
      <path d={wire} stroke="var(--muted)" strokeWidth="2" fill="none" />
      <Flow d="M60 20 H300 M300 88 H60" at={at} gap={20} />
      <g fontSize="14" textAnchor="middle" fill="var(--text)">
        <path d="M60 41 V49 M42 49 H78 M51 60 H69 M60 60 V68" stroke="var(--ph-b)" strokeWidth="3" />
        <text x="21" y="59" fill="var(--ph-b)">{e} V</text>
        <text x="92" y="48" fill="var(--pole-n)">+</text>
        <text x="92" y="69" fill="var(--pole-s)">−</text>
        <rect x="292" y="41" width="16" height="27" fill="var(--ph-a)" />
        <text x="332" y="59" fill="var(--ph-a)">3 Ω</text>
        <text x="270" y="43">A</text><text x="270" y="75">B</text>
        <text x="180" y="59" fill="var(--flow)">전류 {current} A →</text>
        <path d="M20 226 H340" stroke="var(--line)" />
        <path d={`M20 226 H72 V${top}`} fill="none" stroke="var(--ph-b)" strokeWidth="3" />
        <path d={`M72 ${top} H206 M284 226 H340`} stroke="var(--muted)" strokeWidth="2" />
        <path d={`M206 ${top} L284 226`} stroke="var(--ph-a)" strokeWidth="3" />
        <text x="139" y={top+20}>A · {e} V</text>
        <text x="306" y="215">B · 0 V</text>
        <text x="72" y="251" fill="var(--ph-b)">전원</text>
        <text x="245" y="251" fill="var(--ph-a)">저항</text>
      </g>
    </svg>
    <div className="fig-body">
      <TimeBar clock={clock} label="시간" format={q => (6*q).toFixed(1)+' s'} />
      <Slider label="전원 전압" min={3} max={12} step={3} value={e} onChange={setE} format={x => x+' V'} />
      <p className="fig-note">화살표는 윗선의 방향만 나타낸다. 점 하나는 1 C에 해당하며 실제 입자의 속도와 크기는 생략했다. 아래는 전원 직전부터 길을 펼친 전위다.</p>
    </div>
  </>}</FigFrame>;
}
