import { useMemo, useRef, useState } from 'react';
import { RichText } from '../../../components/RichText';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { EndSlider } from '../../EndSlider';
import { FigFrame } from '../../FigFrame';
import type { MotorParams, PartId } from './motor-parts.scene';

const scene = () => import('./motor-parts.scene');
const PARTS: { id: PartId; name: string; text: string; only?: 'cage' | 'wound' }[] = [
  { id: 'core', name: '고정자 철심', text: '두께 0.35~0.5 mm의 **규소강판**을 한 장씩 절연해 쌓는다. 규소를 넣으면 **히스테리시스손**이, 얇게 나눠 쌓으면 **와류손**(맴돌이 전류로 생기는 손실)이 준다.' },
  { id: 'coil', name: '고정자 권선', text: '홈에 넣은 3상 권선이다. 여기에 3상 전류를 흘리면 회전자계가 생긴다. 코일 색은 아래 풀이처럼 상을 가른다.' },
  { id: 'gap', name: '공극', text: '고정자와 회전자 사이의 틈이다. **좁을수록** 여자전류가 작아 **역률이 좋다.** 대신 기계적으로 닿을 위험과 누설이 늘어 보통 0.3~2.5 mm로 둔다. 그림에서는 틈을 키워 그렸다.' },
  { id: 'cage', name: '농형 권선', only: 'cage', text: '홈에 넣은 도체 막대의 양 끝을 **단락환**으로 이은 새장 모양이다. 절연도 브러시도 없어 **튼튼하고 값이 싸다.** 대신 기동전류가 크고 기동토크가 작다.' },
  { id: 'cage', name: '회전자 권선', only: 'wound', text: '고정자처럼 3상 권선을 감고 Y로 잇는다. 끝은 슬립링으로 나온다. 색은 아래 풀이처럼 상을 가른다.' },
  { id: 'ring', name: '슬립링', only: 'wound', text: '브러시를 거쳐 **2차 저항**을 밖에서 넣는다. 저항을 키우면 **기동전류는 줄고, 어느 정도까지는 기동토크가 커진다**(비례추이).' },
  { id: 'shaft', name: '축', text: '토크를 부하로 전한다. 끝의 홈(키홈)에 키를 끼워 풀리나 커플링이 헛돌지 않게 한다.' },
  { id: 'fan', name: '냉각팬', text: '축과 함께 돌며 외함의 방열판에 바람을 보낸다. 저속으로 오래 돌리면 바람이 약해져 과열되기 쉽다.' },
];
const APART: View = { az: 50, el: 17, dist: 19.5, target: [0, 0, 1.15] };
/** 권선형은 슬립링이 회전자 뒤에 가려지지 않게 더 옆에서 본다 */
const APART_WOUND: View = { az: 68, el: 17, dist: 21, target: [0, 0, 1.6] };
const TOGETHER: View = { az: 38, el: 17, dist: 11.8, target: [0, 0, 0.2] };

/** 유도전동기의 부품 */
export default function MotorParts() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock((2 * Math.PI) / 0.9, host); // 장면의 축이 1초에 0.9 rad 돈다
  const [apart, setApart] = useState(0);
  const [kind, setKind] = useState<'cage' | 'wound'>('cage');
  const [pick, setPick] = useState<PartId | null>(null);
  const p = useMemo<MotorParams>(() => ({ apart, kind, pick }), [apart, kind, pick]);
  const list = PARTS.filter((x) => !x.only || x.only === kind);
  const chosen = list.find((x) => x.id === pick);
  return (
    <FigFrame title="3상 유도전동기의 구조" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={apart > 0.5 ? (kind === 'wound' ? APART_WOUND : APART) : TOGETHER} big={big} aspect={0.8} label="유도전동기를 분해해 보는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="축이 돈 각" />
            <EndSlider label="분해한 정도" from="조립" to="분해" value={apart} onChange={setApart} />
            <Seg label="회전자 종류" options={[{ value: 'cage', label: '농형' }, { value: 'wound', label: '권선형' }]} value={kind} onChange={(v) => { setKind(v); setPick(null); }} />
            <div className="chips" role="group" aria-label="부품 고르기">
              {list.map((x) => <button key={x.name} type="button" aria-pressed={pick === x.id} onClick={() => setPick(pick === x.id ? null : x.id)}>{x.name}</button>)}
            </div>
            <p className="fig-note" aria-live="polite">{chosen ? <RichText text={chosen.text} /> : '부품 이름을 누르면 그 부품만 또렷하게 보인다.'}</p>
            {(chosen?.id === 'coil' || (chosen?.id === 'cage' && kind === 'wound')) && (
              <p className="legend-row">{(['a', 'b', 'c'] as const).map((ph) => <span key={ph}><i style={{ background: `var(--ph-${ph})` }} />{ph}상</span>)}</p>
            )}
          </div>
        </>
      )}
    </FigFrame>
  );
}
