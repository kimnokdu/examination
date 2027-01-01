import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves } from '../../../motion/Waves';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { sides, spanFactor } from './coil-span.math';

/** 두 변의 기본파가 아직 더해지는 폭에서도 제3고조파는 서로 지워진다. */
export default function CoilHarmonics() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const [slots, setSlots] = useState(4);
  const waves = useMemo(() => [1, 3].map((n) => {
    const { first, second, sum } = sides(slots, n);
    return [
      { label: '가는 변', color: 'var(--ph-a)', f: first },
      { label: '오는 변', color: 'var(--ph-c)', f: second, dash: true },
      { label: n === 1 ? '기본파 합' : '제3고조파 합', color: 'var(--text)', f: sum },
    ];
  }), [slots]);
  return <FigFrame title="같은 시각에 두 변이 내는 기전력" host={host}>
    {() => <div className="fig-body">
      {waves.map((w) => <Waves key={w[2].label} waves={w} height={118} clock={clock} label={w[2].label} />)}
      <TimeBar clock={clock} label="기본파 위상" format={(u) => Math.round(360 * u) + '°'} />
      <Seg label="폭" value={slots} onChange={setSlots} options={[{ value: 6, label: '180°' }, { value: 5, label: '150°' }, { value: 4, label: '120°' }]} />
      <p className="fig-note">전절 때의 각 진폭을 1로 맞춰 천천히 그렸다. 기본파는 {spanFactor(slots).toFixed(3)}배, 제3고조파는 {spanFactor(slots, 3).toFixed(3)}배다. 전절이면 두 변의 선이 겹친다.</p>
    </div>}
  </FigFrame>;
}
