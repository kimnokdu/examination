import { useMemo, useRef, useState } from 'react';
import { RichText } from '../../../components/RichText';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { EndSlider } from '../../EndSlider';
import { FigFrame } from '../../FigFrame';
import type { DcPart, DcPartsParams } from './dc-parts.scene';

const scene = () => import('./dc-parts.scene');
const PARTS: { id: DcPart; name: string; text: string }[] = [
  { id: 'yoke', name: '계철', text: '기계의 바깥틀이면서 자극과 자극 사이로 자속이 지나는 **길**이다.' },
  { id: 'pole', name: '자극', text: 'N극(빨강)과 S극(파랑)이 번갈아 놓인다. 전기자를 마주 보는 끝의 **극편**을 넓혀 공극의 자속을 고르게 편다.' },
  { id: 'field', name: '계자권선', text: '자극에 감은 코일이다. 여기에 직류인 **계자전류**를 흘려 자속을 만든다.' },
  { id: 'core', name: '전기자 철심', text: '도체를 넣을 홈이 있는 회전자다. 철심이 도는 동안 자속이 계속 바뀌므로 **규소강판을 한 장씩 절연해 쌓아** 철손을 줄인다.' },
  { id: 'winding', name: '전기자 권선', text: '홈에 넣은 도체다. 자속을 잘라 **기전력을 낸다.** 코일의 끝은 정류자편에 이어진다.' },
  { id: 'commutator', name: '정류자', text: '구리로 된 **정류자편**을 얇은 절연물(운모)로 갈라 둥글게 묶었다. 전기자와 함께 돈다.' },
  { id: 'brush', name: '브러시', text: '도는 정류자에 눌러 대어 전류를 꺼내는 탄소 막대다. **움직이지 않는다.**' },
];
const TOGETHER: View = { az: 34, el: 16, dist: 12.4, target: [0, 0, 0.5] };
const APART: View = { az: 52, el: 15, dist: 16.6, target: [0, 0, 1.9] };

/** 계자는 바깥에 서 있고 전기자와 정류자가 한 몸으로 돈다 */
export default function DcParts() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock((2 * Math.PI) / 0.7, host); // 장면의 축이 1초에 0.7 rad 돈다
  const [apart, setApart] = useState(0);
  const [pick, setPick] = useState<DcPart | null>(null);
  const p = useMemo<DcPartsParams>(() => ({ apart, pick }), [apart, pick]);
  const chosen = PARTS.find((x) => x.id === pick);
  return (
    <FigFrame title="직류기의 구조(4극)" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={apart > 0.5 ? APART : TOGETHER} big={big} aspect={0.8} label="4극 직류기를 분해해 보는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전기자가 돈 각" />
            <EndSlider label="분해한 정도" from="조립" to="분해" value={apart} onChange={setApart} />
            <div className="chips" role="group" aria-label="부품 고르기">
              {PARTS.map((x) => <button key={x.id} type="button" aria-pressed={pick === x.id} onClick={() => setPick(pick === x.id ? null : x.id)}>{x.name}</button>)}
            </div>
            <p className="fig-note" aria-live="polite">{chosen ? <RichText text={chosen.text} /> : '부품 이름을 누르면 그 부품만 또렷하게 보인다. 양 끝의 축받이와 덮개는 뺐다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
