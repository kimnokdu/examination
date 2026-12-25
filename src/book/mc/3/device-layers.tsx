import { useMemo, useState } from 'react';
import { RichText } from '../../../components/RichText';
import { Stage } from '../../../stage/Stage';
import { FigFrame } from '../../FigFrame';
import type { DeviceParams } from './device-layers.scene';

const scene = () => import('./device-layers.scene');
const DEVICES: { id: DeviceParams['device']; name: string; text: string }[] = [
  { id: 'diode', name: '다이오드', text: '**p n** 두 층, 단자 둘. 애노드 A(p 쪽)에서 캐소드 K(n 쪽)로만 흐른다. 신호를 넣는 단자가 없다.' },
  { id: 'thyristor', name: '사이리스터', text: '**p n p n** 네 층, 단자 셋. 안쪽의 p층에 게이트 G를 달았다. 게이트 신호를 받아야 A에서 K로 흐른다.' },
  { id: 'bjt', name: '파워트랜지스터', text: '**n p n** 세 층(n+와 n−는 둘 다 n). 가운데 p층이 베이스 B다. B에 전류를 넣는 동안만 컬렉터 C에서 이미터 E로 흐른다.' },
  { id: 'mosfet', name: 'MOSFET', text: '게이트 G가 **산화막**으로 떨어져 있다. G에 전압을 걸면 막 밑의 p층 겉에 전자의 길(채널)이 생겨 드레인 D에서 소스 S로 흐른다.' },
  { id: 'igbt', name: 'IGBT', text: 'MOSFET의 **맨 아래 n+층을 p+층으로** 바꾼 모양이다. 위는 MOSFET처럼 전압으로 켜고, 아래 p+층이 양공을 보내 큰 전류가 낮은 전압강하로 흐른다.' },
];

/** 층을 어떻게 쌓고 게이트를 어디에 다느냐가 소자를 가른다는 것을 알게 된다 */
export default function DeviceLayers() {
  const [device, setDevice] = useState<DeviceParams['device']>('diode');
  const p = useMemo<DeviceParams>(() => ({ device }), [device]);
  const chosen = DEVICES.find((x) => x.id === device)!;
  return (
    <FigFrame title="전력용 소자의 층 구조">
      {(big) => (
        <>
          <Stage scene={scene} params={p} big={big} aspect={0.82} label={`${chosen.name}의 p층과 n층을 쌓은 3D 그림`} />
          <div className="fig-body">
            <div className="chips" role="group" aria-label="소자 고르기">
              {DEVICES.map((x) => <button key={x.id} type="button" aria-pressed={device === x.id} onClick={() => setDevice(x.id)}>{x.name}</button>)}
            </div>
            <p className="legend-row">
              <span><i style={{ background: 'var(--ph-a)' }} />p형</span>
              <span><i style={{ background: 'var(--ph-c)' }} />n형</span>
              <span><i style={{ background: 'var(--m-alu)' }} />금속 전극</span>
              <span><i style={{ background: 'var(--accent)' }} />켜졌을 때 전류</span>
            </p>
            <p className="fig-note" aria-live="polite"><RichText text={chosen.text} /></p>
            <p className="fig-note">층의 두께와 폭은 알아보기 좋게 정했다. n+, p+의 +는 불순물을 많이 넣었다는 표시이고 n−의 −는 적게 넣었다는 표시다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
