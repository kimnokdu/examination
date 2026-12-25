import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { currentFor, speed, type Kind } from './motor.math';

/** 그림의 시계가 한 번 도는 시간(초). 속도를 소수 둘째 자리로 두면 이때 바퀴가 딱 떨어진다 */
const PERIOD = 200;
/** 정격 속도를 1초에 반 바퀴로 늦추어 보인다 */
const REV = 0.5;
const ROTORS: { kind: Kind; name: string; x: number }[] = [{ kind: 'shunt', name: '분권', x: 92 }, { kind: 'series', name: '직권', x: 268 }];
const [CY, R] = [84, 58];

/** 부하가 가벼워지면 분권은 속도가 거의 그대로인데 직권은 걷잡을 수 없이 빨라진다 */
export default function MotorRun() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const now = useTime(clock);
  const [T, setT] = useState(1);
  return (
    <FigFrame title="같은 부하를 거는 두 전동기" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 206" role="img" aria-label={`부하 토크 ${T}배에서 도는 분권전동기와 직권전동기`}>
            {ROTORS.map(({ kind, name, x }) => {
              const I = currentFor(kind, T);
              const N = Math.round(speed(kind, I) * 100) / 100;
              const a = 2 * Math.PI * REV * N * now;
              const fast = N > 2;
              return (
                <g key={kind}>
                  <text x={x} y={18} fontSize={14} textAnchor="middle" fill="var(--text)">{name}</text>
                  <circle cx={x} cy={CY} r={R} fill="var(--surface)" stroke={fast ? 'var(--bad)' : 'var(--text)'} strokeWidth={fast ? 3 : 1.8} />
                  <line x1={x} y1={CY} x2={x + (R - 12) * Math.cos(a)} y2={CY - (R - 12) * Math.sin(a)} stroke="var(--ph-c)" strokeWidth={5} />
                  <circle cx={x} cy={CY} r={7} fill="var(--muted)" />
                  <text x={x} y={164} fontSize={14} textAnchor="middle" fill={fast ? 'var(--bad)' : 'var(--ph-c)'}>{`속도 ${N.toFixed(2)}배`}</text>
                  <text x={x} y={184} fontSize={13} textAnchor="middle" fill="var(--flow)">{`전류 ${I.toFixed(2)}배`}</text>
                  {fast && <text x={x} y={202} fontSize={13} textAnchor="middle" fill="var(--bad)">위험하게 빠르다</text>}
                </g>
              );
            })}
          </svg>
          <TimeBar clock={clock} format={(q) => `${Math.floor(q * PERIOD)}초`} />
          <Slider label="부하 토크" min={0.05} max={1.5} step={0.05} value={T} onChange={setT} format={(v) => `${v.toFixed(2)}배`} />
          <p className="fig-note">모두 정격이 1이다. 정격 속도를 1초에 반 바퀴로 늦추어 그렸다. 부하 토크가 0에 가까운 것은 벨트가 벗겨진 때다.</p>
        </div>
      )}
    </FigFrame>
  );
}
