import { useMemo, useState } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import type { Volt } from './heights.math';

const scene = () => import('./wire-heights.scene');
const VOLTS = [{ value: 'high', label: '고압' }, { value: 'kv22', label: '22.9 kV' }, { value: 'kv154', label: '154 kV' }, { value: 'kv345', label: '345 kV' }] as const;
const OTHER = [{ value: 'field', label: '그 밖의 곳' }, { value: 'hill', label: '산지 등' }] as const;
const NOTE: Record<Volt, string> = {
  high: '고압(KEC 332.5). 보도교 값은 노면에서 잰다. 산지 값은 따로 없어 그 밖의 곳과 같다.',
  kv22: '35 kV 이하(333.7). 보도교 4 m는 특고압 절연전선·케이블일 때다. 산지 값은 따로 없다.',
  kv154: '35 kV 초과 160 kV 이하(333.7). 보도교 5 m는 케이블일 때다. 산지 5 m는 사람이 쉽게 못 가는 곳이다.',
  kv345: '160 kV 초과(333.7). 19단이라 2.28 m를 더한다. 보도교는 따로 정한 값이 없어 6 m에 더했다.',
};

/** 같은 곳이라도 전압이 높아지면 전선을 더 높이 걸어야 하고, 재는 면(지표, 레일면, 노면)은 곳마다 다르다 */
export default function WireHeights() {
  const [volt, setVolt] = useState<Volt>('high');
  const [other, setOther] = useState<'field' | 'hill'>('field');
  const params = useMemo(() => ({ volt, other }), [volt, other]);
  return (
    <FigFrame title="전압과 장소로 정하는 높이">
      {(big) => (
        <>
          <Stage scene={scene} params={params} big={big} aspect={0.9} label="도로, 철도, 횡단보도교, 그 밖의 곳 위에 전압에 따른 최소 높이로 걸린 전선과 높이 치수를 보이는 3D 그림" />
          <div className="fig-body">
            <Seg label="사용전압" options={VOLTS} value={volt} onChange={setVolt} />
            <Seg label="넷째 자리" options={OTHER} value={other} onChange={setOther} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>{NOTE[volt]} 다리 바닥 3 m와 가로 폭은 그림의 값이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
