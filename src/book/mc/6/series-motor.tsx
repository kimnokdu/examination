import { useMemo, useRef, useState } from 'react';
import { RichText } from '../../../components/RichText';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { EndSlider } from '../../EndSlider';
import { FigFrame } from '../../FigFrame';
import type { SeriesMotorParams, SeriesPart } from './series-motor.scene';

const scene = () => import('./series-motor.scene');
const PARTS: { id: SeriesPart; name: string; text: string }[] = [
  { id: 'stator', name: '고정자 철심', text: '계철과 자극까지 **얇은 철판을 쌓는다.** 자속이 교번하므로 통짜 쇠면 맴돌이 전류로 뜨거워진다.' },
  { id: 'field', name: '계자권선', text: '전기자와 **직렬**이다. 리액턴스를 줄이려고 권수를 **적게** 감는다.' },
  { id: 'comp', name: '보상권선', text: '양쪽 극편의 홈에 넣어 가로로 이은 납작한 코일이다(파란 선). 전기자가 만드는 위아래 방향의 자속을 지운다.' },
  { id: 'core', name: '전기자 철심', text: '철판을 쌓은 회전자다. 도체를 넣을 홈이 있다.' },
  { id: 'winding', name: '전기자 권선', text: '권수를 **많게** 감는다. 약한 자속으로도 토크를 내려는 것이다. 코일의 한쪽 변만 그렸다.' },
  { id: 'commutator', name: '정류자', text: '코일의 끝이 이어진 구리 편이다. 전기자와 함께 돌며 코일의 전류를 뒤집는다.' },
  { id: 'brush', name: '브러시', text: '직렬 회로의 전류를 전기자에 넣는다. 두 브러시를 이은 축은 자극의 축과 **직각**이다.' },
];
const TOGETHER: View = { az: 30, el: 16, dist: 12.2, target: [0, 0, 0.5] };
const APART: View = { az: 50, el: 15, dist: 16.8, target: [0, 0, 2] };

/** 직류 직권전동기와 다른 곳: 고정자까지 쌓은 철심, 권수가 적은 계자, 극편의 보상권선 */
export default function SeriesMotor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock((2 * Math.PI) / 0.7, host); // 장면의 축이 1초에 0.7 rad 돈다
  const [apart, setApart] = useState(1);
  const [pick, setPick] = useState<SeriesPart | null>(null);
  const p = useMemo<SeriesMotorParams>(() => ({ apart, pick }), [apart, pick]);
  const chosen = PARTS.find((x) => x.id === pick);
  return (
    <FigFrame title="단상 직권 정류자 전동기의 구조" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={apart > 0.5 ? APART : TOGETHER} big={big} aspect={0.8} label="2극 단상 직권 정류자 전동기를 분해해 보는 3D 그림" />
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
