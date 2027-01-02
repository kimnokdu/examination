import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { fenceRange, stringVoltage } from './gen.math';

const MODULES = [{ value: 40, label: '모듈 40 V' }, { value: 50, label: '모듈 50 V' }];
const x = (v: number) => 20 + (v / 1600) * 320;

/** 모듈을 직렬로 이을수록 직렬군의 개방전압이 커지고, 750 V 를 넘으면 울타리 같은 안전조치가 필요하다 */
export default function PvString() {
  const [module, setModule] = useState(50);
  const [count, setCount] = useState(16);
  const v = stringVoltage(module, count);
  const range = fenceRange(v);
  const n = Math.min(count, 30);
  return (
    <FigFrame title="직렬군의 개방전압">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label={`모듈 ${count}장 직렬의 최대개방전압 ${v} V`}>
            {Array.from({ length: n }, (_, i) => (
              <rect key={i} x={20 + (i % 15) * 21.4} y={10 + Math.floor(i / 15) * 30} width={17} height={24} rx={2} fill="var(--m-paint)" fillOpacity={0.75} stroke="var(--text)" strokeWidth={1} />
            ))}
            <rect x={20} y={90} width={320} height={14} fill="var(--line)" />
            <rect x={x(750)} y={90} width={x(1500) - x(750)} height={14} fill="var(--accent)" fillOpacity={0.35} />
            <rect x={20} y={90} width={x(v) - 20} height={14} fill={range === 'in' ? 'var(--bad)' : 'var(--muted)'} />
            <text x={x(750)} y={122} fontSize="12" textAnchor="middle" fill="var(--accent)">750 V</text>
            <text x={x(1500)} y={122} fontSize="12" textAnchor="middle" fill="var(--accent)">1,500 V</text>
            <text x={20} y={122} fontSize="12" fill="var(--muted)">0</text>
            <text x={20} y={144} fontSize="14" fontWeight={700} fill="var(--text)">{`${module} V × ${count}장 = ${v.toLocaleString('en-US')} V`}</text>
          </svg>
          <p className="fig-note" style={{ minHeight: '5.1em' }}>
            {range === 'in' ? <>직류 750 V 초과 1,500 V 이하다. <b>울타리 등의 안전조치</b>를 설치장소에 맞게 한다.</> : range === 'below' ? '직류 750 V 이하라서 521.1의 5의 안전조치 대상이 아니다.' : '1,500 V를 넘어 521.1의 5가 적은 범위 밖이다.'}
          </p>
          <Seg label="모듈 하나의 개방전압" options={MODULES} value={module} onChange={setModule} />
          <Slider label="직렬 수" min={2} max={30} step={1} value={count} onChange={setCount} format={(c) => `${c}장`} />
          <p className="fig-note">모듈의 개방전압은 그림을 위한 보기 값이고 온도의 영향은 뺐다.</p>
        </div>
      )}
    </FigFrame>
  );
}
