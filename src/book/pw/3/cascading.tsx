import { useRef, useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { FigFrame } from '../../FigFrame';
import { BANK_SIZE, cascade } from './feeder.math';

const X = (k: number) => 60 + k * 82;
const FUSES = [{ value: false, label: '구분 퓨즈 없음' }, { value: true, label: '구분 퓨즈 있음' }] as const;
/** 시간 막대 한 바퀴를 나누는 칸. 단계가 더 적으면 마지막 모습에 머문다 */
const SLOTS = 5;

/** 변압기 하나가 빠지면 남은 것이 그 부하까지 지고, 여유가 없으면 차례로 끊어진다. 구분 퓨즈는 고장 난 구간에서 멈춘다 */
export default function Cascading() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  useTime(clock);
  const [fuses, setFuses] = useState(false);
  const [load, setLoad] = useState(80);
  const steps = cascade(load / 100, fuses);
  const at = Math.min(steps.length - 1, Math.floor(clock.phase * SLOTS));
  const s = steps[at];
  const n = s.alive.filter(Boolean).length;
  const each = Math.round(s.each * 100);
  const say = at === 0 ? '평소 모습이다. 네 대가 제 구간을 맡는다.'
    : fuses ? '구분 퓨즈가 고장 구간만 끊었다. 나머지의 부하는 그대로다.'
      : n === 0 ? '변압기가 모두 끊어져 네 구간이 다 꺼졌다. 캐스케이딩이다.'
        : each <= 100 ? (at === 1 && steps.length === 2 ? '셋이 나눠 져도 용량 안이다. 여기서 멈춘다.' : '남은 변압기가 버틴다.')
          : '남은 변압기가 용량을 넘었다. 곧 다음 퓨즈가 끊어진다.';
  return (
    <FigFrame title="저압뱅킹의 캐스케이딩" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label="저압선으로 이어진 변압기 네 대. 둘째가 고장 난 뒤의 차례">
            <line x1={20} y1={26} x2={340} y2={26} stroke="var(--text)" strokeWidth={2} />
            <Txt x={20} y={16} anchor="start">고압 배전선</Txt>
            {Array.from({ length: BANK_SIZE }, (_, k) => {
              const x = X(k);
              const on = s.alive[k];
              const fed = s.fed[k];
              const color = on ? 'var(--text)' : 'var(--bad)';
              return (
                <g key={k}>
                  <line x1={x} y1={26} x2={x} y2={46} stroke={color} strokeWidth={1.8} />
                  <rect x={x - 7} y={32} width={14} height={8} fill={on ? 'var(--surface)' : 'var(--bad)'} stroke={color} strokeWidth={1.4} />
                  <circle cx={x} cy={54} r={9} fill="none" stroke={color} strokeWidth={1.8} />
                  <circle cx={x} cy={64} r={9} fill="none" stroke={color} strokeWidth={1.8} />
                  <line x1={x} y1={73} x2={x} y2={104} stroke={on ? 'var(--text)' : 'var(--muted)'} strokeWidth={1.8} strokeDasharray={on ? undefined : '4 4'} />
                  <line x1={x - 24} y1={104} x2={x + 24} y2={104} stroke={fed ? 'var(--text)' : 'var(--muted)'} strokeWidth={fed ? 2.6 : 1.4} strokeDasharray={fed ? undefined : '4 4'} />
                  <path d={`M${x - 11} 134L${x} 124L${x + 11} 134V148H${x - 11}Z`} fill={fed ? 'var(--ok)' : 'none'} fillOpacity={0.25} stroke={fed ? 'var(--ok)' : 'var(--bad)'} strokeWidth={1.8} />
                  <line x1={x} y1={104} x2={x} y2={124} stroke={fed ? 'var(--text)' : 'var(--muted)'} strokeWidth={1.4} />
                  <Txt x={x} y={164} color={fed ? 'var(--ok)' : 'var(--bad)'}>{fed ? '받음' : '정전'}</Txt>
                  <Txt x={x + 15} y={62} anchor="start" color={color}>{on ? `${each}%` : '끊김'}</Txt>
                </g>
              );
            })}
            {Array.from({ length: BANK_SIZE - 1 }, (_, k) => {
              const x = (X(k) + X(k + 1)) / 2;
              // 고장 난 둘째 구간의 양옆
              const open = fuses && at > 0 && k < 2;
              const linked = s.fed[k] && s.fed[k + 1];
              return (
                <g key={k}>
                  <line x1={X(k) + 24} y1={104} x2={X(k + 1) - 24} y2={104} stroke={linked ? 'var(--text)' : 'var(--muted)'} strokeWidth={linked ? 2.6 : 1.4} strokeDasharray={linked ? undefined : '4 4'} />
                  {fuses && <rect x={x - 8} y={99} width={16} height={10} fill={open ? 'var(--bad)' : 'var(--surface)'} stroke={open ? 'var(--bad)' : 'var(--text)'} strokeWidth={1.4} />}
                </g>
              );
            })}
            <Txt x={180} y={180} color="var(--muted)">% = 변압기 용량에 대한 부하</Txt>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} label="차례" format={() => `${at + 1}/${steps.length}`} />
            <Seg label="저압선의 구분 퓨즈" options={FUSES} value={fuses} onChange={setFuses} />
            <Slider label="평소의 부하" min={50} max={95} step={5} value={load} onChange={setLoad} format={(v) => `${v} %`} />
            <p className="fig-note">
              <strong>{`일하는 변압기 ${n}대`}</strong><br />
              {/* 문장이 바뀌어도 높이가 같게 두 줄을 잡아 둔다 */}
              <span style={{ display: 'block', minHeight: '3.4em' }}>{say}</span>
              차례를 보이려고 느리게 그렸다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
