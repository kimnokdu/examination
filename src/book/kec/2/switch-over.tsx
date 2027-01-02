import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { SWITCH, switchClass } from './appliance.math';

const CHOICES = [
  { value: 0, label: '무순단' }, { value: 0.15, label: '0.15초' }, { value: 0.5, label: '0.5초' },
  { value: 5, label: '5초' }, { value: 15, label: '15초' },
];
/** 시간 눈금: 짧은 시간도 보이게 같은 폭에 다른 길이를 담았다 */
const TICKS = [-1, 0, 0.15, 0.5, 5, 15, 20];
const X = [40, 88, 136, 184, 232, 280, 340];
const pick = (from: number[], to: number[], v: number) => {
  const i = Math.max(1, from.findIndex((a) => a >= v));
  return to[i - 1] + ((v - from[i - 1]) / (from[i] - from[i - 1])) * (to[i] - to[i - 1]);
};
const STILL = X.map((_, i) => i);

/** 상용전원이 끊긴 뒤 비상용 예비전원이 이어받기까지의 빈 시간을 갈래마다 본다 */
export default function SwitchOver() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  useTime(clock);
  const [delay, setDelay] = useState(5);
  const t = pick(STILL, TICKS, clock.phase * (TICKS.length - 1));
  const now = pick(TICKS, X, t);
  const lit = t < 0 || t >= delay;
  const gone = t >= 0;
  const restore = pick(TICKS, X, delay);
  const name = SWITCH[switchClass(delay)].name;
  return (
    <FigFrame title="정전에서 예비전원까지" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 186" role="img" aria-label={`${name}: 정전 뒤 ${delay}초 안에 예비전원이 부하를 이어받는다`}>
            <text x={40} y={20} fontSize="12" fill="var(--text)">상용전원</text>
            <path d={`M40 30 H88 V58 H340`} fill="none" stroke="var(--muted)" strokeWidth={2.5} />
            <text x={40} y={84} fontSize="12" fill="var(--text)">비상 부하의 전원</text>
            <path d={delay ? `M40 94 H88 V122 H${restore} V94 H340` : 'M40 94 H340'} fill="none" stroke="var(--flow)" strokeWidth={2.5} />
            {delay > 0 && <rect x={88} y={94} width={restore - 88} height={28} fill="var(--bad)" opacity={0.18} />}
            <path d={`M${now} 26 V62 M${now} 90 V132`} stroke="var(--accent)" strokeWidth={1.5} strokeDasharray="4 3" />
            {TICKS.map((v, i) => <text key={v} x={X[i]} y={148} fontSize="12" textAnchor="middle" fill="var(--muted)">{v < 0 ? '' : v}</text>)}
            <text x={340} y={164} fontSize="12" textAnchor="end" fill="var(--muted)">정전 뒤의 시간 [초]</text>
            <circle cx={50} cy={172} r={9} fill={lit ? 'var(--wire-yellow)' : 'var(--bg)'} stroke="var(--text)" strokeWidth={1.5} />
            <text x={66} y={176} fontSize="13" fontWeight={700} fill={lit ? 'var(--text)' : 'var(--bad)'}>{!gone ? '정전 전' : lit ? '켜짐' : '꺼짐'}</text>
          </svg>
          <TimeBar clock={clock} format={(q) => { const v = pick(STILL, TICKS, q * (TICKS.length - 1)); return v < 0 ? '정전 전' : `${v.toFixed(v < 1 ? 2 : 1)}초`; }} />
          <Seg label="절환에 걸리는 시간(이내)" options={CHOICES} value={delay} onChange={setDelay} />
          <p className="fig-note" style={{ minHeight: '3.4em' }}>{`${name}: ${delay ? `자동 전원공급이 ${delay}초 이내에 되살아난다` : '과도 시간에도 전원이 이어진다'}. 눈금 간격은 시간에 비례하지 않는다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}
