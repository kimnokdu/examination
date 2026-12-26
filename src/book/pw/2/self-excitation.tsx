import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { climb, genVoltage, operating, selfExcites } from './long-line.math';

const s = makeScale({ x0: 40, x1: 344, y0: 24, y1: 218 }, [0, 3], [0, 1.5]);
const REACTOR = 0.5;

/** 선로의 충전 특성선이 발전기의 곡선보다 눕게 되면, 작은 잔류전압에서 전류와 전압이 서로 키워 높은 전압에서 멈춘다 */
export default function SelfExcitation() {
  const [charge, setCharge] = useState(120);
  const [n, setN] = useState(1);
  const [reactor, setReactor] = useState(false);
  const qNet = charge / 100 - (reactor ? REACTOR : 0);
  const at = operating(qNet, n);
  const steps = climb(qNet, n).map((p, i) => `${i ? 'L' : 'M'}${s.x(p.i).toFixed(1)} ${s.y(p.v).toFixed(1)}`).join('');
  const high = selfExcites(qNet, n);
  return (
    <FigFrame title="발전기의 자기여자">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label="발전기의 진상전류에 대한 전압 곡선과 선로의 충전 특성선이 만나는 점">
            <Axes s={s} xTicks={[0, 1, 2, 3]} yTicks={[0, 0.5, 1, 1.5]} xLabel="진상전류 [pu]" yLabel="단자전압 [pu]" />
            <path d={s.path((i) => genVoltage(i, n))} fill="none" stroke="var(--text)" strokeWidth={2.4} />
            {qNet > 0 && <path d={s.path((i) => i / qNet)} fill="none" stroke="var(--muted)" strokeWidth={2.2} strokeDasharray="7 4" />}
            {qNet > 0 && <path d={steps} fill="none" stroke="var(--flow)" strokeWidth={1.4} />}
            <circle cx={s.x(at.i)} cy={s.y(at.v)} r={5} fill="var(--text)" />
            <text x={344} y={196} fontSize="13" textAnchor="end" fill="var(--text)">{`자리 잡는 전압 ${Math.round(at.v * 100)}%`}</text>
            <text x={344} y={212} fontSize="12" textAnchor="end" fill="var(--muted)">{svgSub(qNet > 0 ? (reactor ? '점선: 선로와 리액터' : '점선: 선로, V = X_C I') : '남은 전류가 진상이 아니다')}</text>
          </svg>
          <div className="fig-body">
            <Slider label="선로 충전용량" min={20} max={200} step={5} value={charge} onChange={setCharge} format={(v) => `${v}%`} />
            <Seg label="발전기" options={[{ value: 1, label: '발전기 1대' }, { value: 2, label: '2대 병렬' }]} value={n} onChange={setN} />
            <Seg label="분로리액터" options={[{ value: false, label: '리액터 없음' }, { value: true, label: '리액터 50%' }]} value={reactor} onChange={setReactor} />
            <p className="fig-note">
              {high ? '계자를 주지 않았는데 전압이 높이 올라간다(자기여자).'
                : qNet > 0 ? '점선이 발전기 곡선보다 가팔라 자기여자의 조건은 아니다. 다만 두 선이 거의 겹치면 남는 전압이 꽤 커지므로 여유를 둔다.'
                  : '진상 전류가 남지 않아 전압이 잔류전압에 머문다.'}
              {' %는 발전기 1대의 정격용량에 견준 값이다. 굵은 곡선은 발전기(동기리액턴스 1 pu, 잔류전압 2%), 계단은 전압과 전류가 서로 키우는 차례다. 곡선은 보기 위해 정한 것이다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
