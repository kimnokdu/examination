import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { FEEDER, feederVoltage, judge, loadAt, peakVoltage, type Method } from './voltage.math';

const s = makeScale({ x0: 44, x1: 340, y0: 22, y1: 188 }, [0, 1], [90, 110]);
const curve = (load: number, m: Method, a: number, b: number) =>
  Array.from({ length: 61 }, (_, k) => { const x = a + ((b - a) * k) / 60; return `${k ? 'L' : 'M'}${s.x(x).toFixed(1)} ${s.y(feederVoltage(x, load, m)).toFixed(1)}`; }).join('');
const METHODS: { value: Method; label: string }[] = [
  { value: 'none', label: '그대로' }, { value: 'send', label: '송전단 전압 올림' }, { value: 'booster', label: '중간에 승압기' }, { value: 'capacitor', label: '끝에 콘덴서' },
];

/** 고정해 둔 대책은 부하가 무거울 때는 낮은 끝을 올리지만 가벼울 때는 넘친다 */
export default function Profile() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  useTime(clock);
  const [method, setMethod] = useState<Method>('none');
  const hour = clock.phase * 24;
  const load = loadAt(hour);
  const state = { high: '너무 높은 곳이 있다', low: '너무 낮은 곳이 있다', ok: '모두 범위 안' }[judge(load, method)];
  return (
    <FigFrame title="하루 동안의 배전선 전압" host={host}>
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span>부하<output>{`${Math.round(load * 100)} %`}</output></span><span>첫 집<output>{`${feederVoltage(FEEDER.first, load, method).toFixed(1)} %`}</output></span><span>끝<output>{`${feederVoltage(1, load, method).toFixed(1)} %`}</output></span><span>가장 높은 곳<output>{`${peakVoltage(load, method).toFixed(1)} %`}</output></span></p>
          <p className="legend-row"><span>판정<output style={{ color: state === '모두 범위 안' ? 'var(--ok-ink)' : 'var(--bad-ink)', minWidth: '11em' }}>{state}</output></span></p>
          <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="송전단에서 선로 끝까지의 전압과 허용 범위">
            <rect x={s.box.x0} y={s.y(FEEDER.high)} width={s.box.x1 - s.box.x0} height={s.y(FEEDER.low) - s.y(FEEDER.high)} fill="var(--ok)" opacity={0.14} stroke="none" />
            <rect x={s.box.x0} y={s.box.y0} width={s.x(FEEDER.first) - s.box.x0} height={s.box.y1 - s.box.y0} fill="var(--muted)" opacity={0.14} stroke="none" />
            <text x={s.x(FEEDER.first) + 4} y={s.box.y1 - 6} fontSize="11" fill="var(--muted)">첫 집</text>
            <line x1={s.x(FEEDER.first)} y1={s.box.y0} x2={s.x(FEEDER.first)} y2={s.box.y1} stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 3" />
            <Axes s={s} xTicks={[0, 0.5, 1]} yTicks={[90, 95, 100, 105, 110]} xLabel="송전단에서의 거리 (끝 = 1)" yLabel="전압 [%]" />
            {method !== 'none' && <path d={curve(load, 'none', 0, 1)} fill="none" stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="6 4" />}
            {method === 'booster' ? (
              <>
                <path d={curve(load, method, 0, 0.5)} fill="none" stroke="var(--text)" strokeWidth={2.8} />
                <path d={`M${s.x(0.5)} ${s.y(feederVoltage(0.5, load, method))}V${s.y(feederVoltage(0.50001, load, method))}`} fill="none" stroke="var(--text)" strokeWidth={2} strokeDasharray="2 3" />
                <path d={curve(load, method, 0.50001, 1)} fill="none" stroke="var(--text)" strokeWidth={2.8} />
              </>
            ) : <path d={curve(load, method, 0, 1)} fill="none" stroke="var(--text)" strokeWidth={2.8} />}
            <circle cx={s.x(1)} cy={s.y(feederVoltage(1, load, method))} r={4} fill="var(--text)" />
          </svg>
          <TimeBar clock={clock} label="하루의 시각" format={(q) => `${Math.floor(q * 24)}시`} />
          <Seg label="대책" options={METHODS} value={method} onChange={setMethod} />
          <p className="fig-note">초록 띠(95~105 %)와 수는 예로 든 값이다. 부하는 선로에 고르게 퍼져 있다고 보았다. 첫 집은 거리 0.1에 있어 그 앞(회색)은 판정하지 않는다. 긴 점선은 대책이 없을 때다.</p>
        </div>
      )}
    </FigFrame>
  );
}
