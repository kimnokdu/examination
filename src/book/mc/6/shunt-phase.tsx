import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import { Arrow } from '../../../visuals/common/Arrow';
import { arcPath, polar } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { fieldLag, meanTorque } from './repulsion.math';

const [X0, Y0] = [70, 30];

/** 계자의 자속이 전압보다 90° 가까이 늦으면 평균 토크가 거의 없다. 콘덴서로 늦음을 지우면 토크가 살아난다 */
export default function ShuntPhase() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(5, host);
  const [k, setK] = useState(0);
  const lag = fieldLag(k / 100);
  const waves = useMemo<Wave[]>(() => {
    const d = (lag * Math.PI) / 180;
    return [
      { label: '전기자 전류', color: 'var(--flow)', f: (w) => Math.sin(w) },
      { label: '자속', color: 'var(--ph-b)', f: (w) => 0.8 * Math.sin(w - d), dash: true },
      { label: '토크', color: 'var(--force)', f: (w) => 0.9 * Math.sin(w) * Math.sin(w - d), fill: true },
    ];
  }, [lag]);
  const [fx, fy] = polar(X0, Y0, 84, -lag);
  return (
    <FigFrame title="자속의 위상과 평균 토크" host={host}>
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span>자속이 늦은 각<output>{lag.toFixed(1)}°</output></span><span>평균 토크<output>{meanTorque(lag).toFixed(2)}배</output></span></p>
          <svg className="viz-svg" viewBox="0 0 360 126" role="img" aria-label="전압과 전기자 전류, 자속의 벡터">
            {lag > 1 && <path d={arcPath(X0, Y0, 30, -lag, 0)} fill="none" stroke="var(--muted)" strokeWidth={1.3} />}
            <Arrow x1={X0} y1={Y0} x2={X0 + 230} y2={Y0} color="var(--text)" width={2} />
            <Arrow x1={X0} y1={Y0} x2={X0 + 130} y2={Y0} color="var(--flow)" width={3.4} />
            {lag > 0.1 ? <Arrow x1={X0} y1={Y0} x2={fx} y2={fy} color="var(--ph-b)" width={3.4} /> : <Arrow x1={X0} y1={Y0 + 7} x2={X0 + 84} y2={Y0 + 7} color="var(--ph-b)" width={3.4} />}
            <Txt x={X0 + 224} y={Y0 - 11} size={13} color="var(--text)">전압 V</Txt>
            <Txt x={X0 + 110} y={Y0 - 11} size={13} color="var(--flow)">I_a</Txt>
            <Txt x={fx + 8} y={Math.max(fy + 10, Y0 + 25)} anchor="start" size={13} color="var(--ph-b)">φ</Txt>
          </svg>
          <Waves clock={clock} waves={waves} label="전기자 전류, 자속, 토크의 한 주기 파형" height={120} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
          <Slider label="상쇄한 정도" min={0} max={100} step={5} value={k} onChange={setK} format={(v) => `${v}%`} />
          <p className="fig-note">계자의 리액턴스를 직렬 콘덴서로 상쇄한 정도를 바꾼다. 전류와 자속의 크기는 그대로 두고 위상만 바꾸었다. 위상이 꼭 맞을 때의 토크가 1배다.</p>
        </div>
      )}
    </FigFrame>
  );
}
