import { useMemo } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import type { CoupleParams } from './couple-coils.scene';
import { coupling, L1, L2 } from './mutual.math';

const scene = () => import('./couple-coils.scene');
const VIEW: View = { az: 14, el: 22, dist: 11.2, target: [0.75, 0, 0] };
const STEPS: { title: string; text: string; p: CoupleParams }[] = [
  { title: '속에 겹쳐 놓는다', p: { d: 0, deg: 0 }, text: '코일 1의 자속 가운데 많은 몫이 코일 2를 지난다. 코일 2의 둥근 면을 지나는 자력선을 보자. 결합계수가 가장 크다.' },
  { title: '멀리 뗀다', p: { d: 2, deg: 0 }, text: '자력선이 대부분 코일 2에 닿기 전에 되돌아간다. 지나지 않는 자속이 **누설자속**이다. $k$ 와 $M$ 이 함께 작아진다.' },
  { title: '직각으로 돌린다', p: { d: 0, deg: 90 }, text: '자력선이 코일 2의 면을 나란히 스친다. 한쪽 면으로 들어온 만큼 같은 면으로 도로 나가서 쇄교자속이 **0**이다. 가까워도 $M=0$ 이다.' },
  { title: '뒤집는다', p: { d: 0, deg: 180 }, text: '자속이 코일 2의 +축과 거꾸로 지난다. $M$ 의 부호가 **−** 로 바뀐다. 크기는 처음과 같다.' },
];

/** 상호인덕턴스는 두 코일의 모양, 거리, 방향으로 정해지고, 결합계수는 자속이 건너가는 정도다 */
export default function CoupleCoils() {
  const { p, change, guide } = useGuided(STEPS);
  const k = useMemo(() => coupling(p.d, p.deg), [p.d, p.deg]);
  const shown = Math.abs(k) < 0.0005 ? 0 : k;
  const m = shown * Math.sqrt(L1 * L2) * 1e6;
  return (
    <FigFrame title="두 코일의 결합">
      {(big) => (
        <>
          <p className="legend-row">
            <span><i style={{ background: 'var(--m-copper)' }} />코일 1(전류를 흘린다)</span>
            <span><i style={{ background: 'var(--m-steel)' }} />코일 2와 +축</span>
          </p>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.68} label="전류가 흐르는 큰 코일 1의 자력선과, 거리와 각도를 바꿀 수 있는 작은 코일 2" />
          <div className="fig-body">
            <p className="fig-note">결합계수 <strong>{minus(Number(Math.abs(shown).toFixed(2)))}</strong> · 상호인덕턴스 <strong>{minus(Number(m.toFixed(2)))} μH</strong></p>
            <Guide {...guide} />
            <Slider label="두 코일의 거리" min={0} max={3} step={0.1} value={p.d} onChange={(d) => change({ d })} format={(v) => `${(v * 5).toFixed(1)} cm`} />
            <Slider label="코일 2의 각" min={0} max={180} step={5} value={p.deg} onChange={(deg) => change({ deg })} format={(v) => `${v}°`} />
            <p className="fig-note">두 코일은 5회씩이고 코일 1은 반지름 5 cm, 길이 4 cm, 코일 2는 반지름 4 cm, 길이 2.5 cm, 도선 반지름은 1.75 mm다. 자력선은 코일 1의 전류만으로 그렸다. 결합계수는 크기이고, 부호는 M에 붙였다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
