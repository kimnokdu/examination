import { useRef, useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Txt, Wire } from '../../../visuals/common/symbols';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { useEase } from '../../../motion/useEase';
import { angleDeg, magnitude, type Complex } from '../../cc/1/complex.math';
import { FigFrame } from '../../FigFrame';
import { EMF, solve, type Earth } from './ground.math';

const EARTHS = [{ value: 'none', label: '비접지' }, { value: 'solid', label: '직접' }, { value: 'resistor', label: '저항' }, { value: 'coil', label: '소호리액터' }] as const;
const STATES = [{ value: false, label: '평상시' }, { value: true, label: 'a상 지락' }] as const;
const LINE = [18, 42, 66];
const PHASE = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const GY = 118;
const [OX, OY, R] = [112, 86, 66];
const at = (z: Complex): [number, number] => [OX + R * z.im * -1, OY - R * z.re];

/** 접지 방식에 따라 대지의 전위가 옮겨 가는 거리와 지락전류의 크기가 서로 반대로 간다 */
export default function GroundFault() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(3, host);
  const t = useTime(clock);
  const [earth, setEarth] = useState<Earth>('none');
  const [fault, setFault] = useState(true);
  const s = solve(earth, fault);
  const [gr, gi, ar, ai] = useEase([s.ground.re, s.ground.im, s.ground.re + s.volts[0].re, s.ground.im + s.volts[0].im]);
  const g = at({ re: gr, im: gi });
  const tips = [at({ re: ar, im: ai }), at(EMF[1]), at(EMF[2])];
  const n = at({ re: 0, im: 0 });
  const amps = magnitude(s.current);
  /** 전류의 위상대로 앞뒤로 흔드는 점 */
  const sway = (z: Complex) => -7 * Math.cos((t / 3) * 2 * Math.PI + (angleDeg(z) * Math.PI) / 180);
  const moving = (z: Complex) => magnitude(z) > 0.01;
  /** 막대의 길이. 0.1배에서 0, 10배마다 34씩 는다(가장 큰 값도 들어가게 눌렀다) */
  const bar = (v: number) => (v < 0.005 ? 0 : 34 * Math.log10(v / 0.1));
  const times = (v: number) => (v < 0.005 ? '0' : v.toFixed(v < 1 ? 2 : v < 10 ? 1 : 0));
  /** 평상시에 선 하나로 흐르는 충전전류 */
  const charging = magnitude(solve(earth, false).cap[1]);
  const moved = Math.hypot(g[0] - n[0], g[1] - n[1]) > 6;
  return (
    <FigFrame title="1선 지락: 접지 방식에 따라" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 140" role="img" aria-label="Y 결선 전원의 세 선과 중성점 접지, 대지 정전용량, a상의 지락">
            {LINE.map((y, i) => (
              <g key={y}>
                <Wire pts={[[36, 42], [60, y], [318, y]]} color={PHASE[i]} width={2} />
                <Txt x={330} y={y + 4} color={PHASE[i]}>{'abc'[i]}</Txt>
              </g>
            ))}
            <circle cx={36} cy={42} r={3} fill="currentColor" />
            <Txt x={28} y={36}>N</Txt>
            <path d={`M14 ${GY}H344`} stroke="var(--muted)" strokeWidth={2.2} />
            <Txt x={344} y={GY + 16} anchor="end" color="var(--muted)">대지</Txt>
            {/* 중성점과 대지 사이 */}
            {earth === 'none' && <path d="M36 42V66M36 94V118M28 66H44M28 94H44" stroke="currentColor" strokeWidth={1.8} fill="none" />}
            {earth === 'solid' && <path d={`M36 42V${GY}`} stroke="currentColor" strokeWidth={3} fill="none" />}
            {earth === 'resistor' && <path d={`M36 42V62L43 66L29 72L43 78L29 84L43 90L36 94V${GY}`} stroke="currentColor" strokeWidth={1.8} fill="none" />}
            {earth === 'coil' && <path d={`M36 42V60${'a7 6 0 0 1 0 12'.repeat(3)}V${GY}`} stroke="currentColor" strokeWidth={1.8} fill="none" />}
            <Txt x={50} y={106} anchor="start">{{ none: '끊김', solid: '도선', resistor: '저항', coil: '리액터' }[earth]}</Txt>
            {/* 대지 정전용량 */}
            {[130, 160, 190].map((x, i) => (
              <g key={x}>
                <path d={`M${x} ${LINE[i]}V88M${x - 8} 88H${x + 8}M${x - 8} 94H${x + 8}M${x} 94V${GY}`} stroke={PHASE[i]} strokeWidth={1.8} fill="none" />
                <circle cx={x} cy={LINE[i]} r={2.5} fill={PHASE[i]} />
              </g>
            ))}
            <Txt x={204} y={106} anchor="start">C</Txt>
            {fault && <path d={`M278 ${LINE[0]}L268 60H280L272 ${GY}`} stroke="var(--bad)" strokeWidth={2.4} fill="none" />}
            {fault && <Txt x={290} y={90} anchor="start" color="var(--bad)">지락</Txt>}
            {fault && moving(s.current) && <Flow d={`M64 ${LINE[0]}H278L268 60H280L272 ${GY}`} at={sway(s.current)} />}
            {fault && moving(s.neutral) && <Flow d={`M272 ${GY}H36V42`} at={sway(s.neutral)} />}
            {[0, 1, 2].map((i) => moving(s.cap[i]) && <Flow key={i} d={`M${130 + 30 * i} ${GY}V${LINE[i]}H64`} at={sway(s.cap[i])} />)}
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 156" role="img" aria-label="대지에서 잰 세 상의 전압 벡터. 점선 삼각형은 처음의 선간전압">
            <path d={`M${at(EMF[0]).join(' ')}L${at(EMF[1]).join(' ')}L${at(EMF[2]).join(' ')}Z`} fill="none" stroke="var(--muted)" strokeDasharray="4 4" />
            {tips.map(([x, y], i) => Math.hypot(x - g[0], y - g[1]) > 3 && <Arrow key={i} x1={g[0]} y1={g[1]} x2={x} y2={y} color={PHASE[i]} width={2.6} head={10} />)}
            {moved && <Arrow x1={g[0]} y1={g[1]} x2={n[0]} y2={n[1]} color="var(--text)" width={1.6} dashed head={8} />}
            <circle cx={n[0]} cy={n[1]} r={3} fill="currentColor" />
            <circle cx={g[0]} cy={g[1]} r={5} fill="none" stroke="currentColor" strokeWidth={1.8} />
            <Txt x={at(EMF[0])[0] - 14} y={at(EMF[0])[1] + 1} color="var(--ph-a)">a</Txt>
            <Txt x={at(EMF[1])[0] + 10} y={at(EMF[1])[1] + 6} color="var(--ph-b)">b</Txt>
            <Txt x={at(EMF[2])[0] - 10} y={at(EMF[2])[1] + 6} color="var(--ph-c)">c</Txt>
            <g fontSize="12">
              <text x={214} y={20}>○ 대지의 전위</text>
              <text x={214} y={36}>● 처음 중성점 N</text>
              <text x={214} y={58} fill="var(--ph-b)">{`b–대지 ${s.vb.toFixed(2)}배`}</text>
              <text x={214} y={74} fill="var(--ph-c)">{`c–대지 ${s.vc.toFixed(2)}배`}</text>
              <text x={214} y={98} fill="var(--flow)">{`평상시 한 선 ${times(charging)}배`}</text>
              <text x={214} y={128} fill="var(--flow)">{`지락전류 ${times(amps)}배`}</text>
            </g>
            <rect x={214} y={103} width={bar(charging)} height={9} fill="var(--flow)" fillOpacity={0.45} />
            <rect x={214} y={133} width={bar(amps)} height={9} fill="var(--flow)" />
            <path d="M214 101V114M214 131V144" stroke="var(--muted)" />
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} label="전류의 흐름" format={(q) => `${Math.round(q * 360)}°`} />
            <Seg label="접지 방식" options={EARTHS} value={earth} onChange={setEarth} />
            <Seg label="상태" options={STATES} value={fault} onChange={setFault} />
            <p className="fig-note">전압은 평상시 상전압의, 전류는 3ωCE의 몇 배다. 막대는 10배마다 같은 길이를 더해 실제 비율이 아니다. 점은 전류의 길과 위상만 보인다. 점선 화살표는 대지에서 잰 N의 전압이다. 값은 견주려고 골랐다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
