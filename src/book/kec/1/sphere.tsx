import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { LEVEL_NAME, SPHERE, type Level } from './lps.math';
import type { SphereParams } from './sphere.scene';

const scene = () => import('./sphere.scene');
const NEAR: View = { az: 16, el: 12, dist: 12, target: [0, 2, 0] };
const WIDE: View = { az: 16, el: 12, dist: 15, target: [0, 2.4, 0] };
const LEVELS = ([1, 2, 3, 4] as const).map((v) => ({ value: v as Level, label: LEVEL_NAME[v] }));
const STEPS: { title: string; text: string; p: SphereParams; view: View }[] = [
  { title: '공을 굴려 본다', view: WIDE, p: { level: 2, rod: 0 }, text: '반지름이 정해진 공을 건물에 대고 굴린다. 공이 **닿는 곳**은 벼락을 직접 맞을 수 있는 곳이다.' },
  { title: '돌침을 세우면', view: WIDE, p: { level: 2, rod: 5 }, text: '지붕 모서리에 **돌침**을 세우면 공이 돌침 끝에 얹혀, 지붕의 많은 곳에 닿지 못한다.' },
  { title: 'Ⅰ 등급은 작은 공', view: NEAR, p: { level: 1, rod: 3 }, text: '**Ⅰ 등급**의 공은 반지름이 가장 작다. 좁은 틈까지 파고들어, 보호하려면 수뢰부를 더 촘촘히 둬야 한다.' },
  { title: 'Ⅳ 등급은 큰 공', view: WIDE, p: { level: 4, rod: 3 }, text: '**Ⅳ 등급**의 공은 크다. 같은 돌침이라도 공이 건물에서 더 높이 떠서 덜 파고든다.' },
];

/** 등급이 높을수록(Ⅰ) 공이 작아 닿는 곳이 늘고, 돌침은 공을 떠받쳐 닿는 곳을 줄인다는 것을 알게 된다 */
export default function Sphere() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(14, host);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="회전구체법" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={step.view} big={big} aspect={0.9} label="건물 위를 반지름이 정해진 공이 굴러가며 닿는 곳을 보여 주는 3D 그림" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)} %`} />
            <Guide {...guide} />
            <Seg label="피뢰시스템 등급" options={LEVELS} value={p.level} onChange={(level) => change({ level })} />
            <Slider label="돌침 높이" min={0} max={10} step={1} value={p.rod} onChange={(rod) => change({ rod })} format={(v) => (v === 0 ? '없음' : `${v} m`)} />
            <p className="fig-note">{`${LEVEL_NAME[p.level]} 등급: 반지름 ${SPHERE[p.level]} m(KS C IEC 62305-3 표 2의 값). 건물은 높이 24 m, 별채 9 m 인 예다. 공은 아랫부분만 그렸다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
