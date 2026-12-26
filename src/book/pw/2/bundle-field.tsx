import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { limitOf, phaseVolt, type FieldParams } from './bundle-field.math';
import { maxField, type Count } from './corona.math';

const scene = () => import('./bundle-field.scene');
const SIDE: View = { az: 26, el: 16, dist: 11 };
const FRONT: View = { az: 0, el: 0, dist: 10.6 };

type Step = { title: string; text: string; p: FieldParams; view: View };
const STEPS: Step[] = [
  { title: '한 가닥일 때', view: SIDE, p: { n: 1, kv: 345, rain: false }, text: '화살표는 겉면 곳곳의 전계(전위경도 g)다. 고리는 공기가 버티는 한계의 길이다. 화살표가 고리 **밖으로 나가면** 코로나가 생긴다.' },
  { title: '두 가닥으로 나눈다', view: SIDE, p: { n: 2, kv: 345, rain: false }, text: '같은 전압인데 화살표가 짧아졌다. 전하가 두 가닥에 나뉘고 굵은 전선처럼 보이기 때문이다. 바깥쪽이 안쪽보다 조금 길다.' },
  { title: '비가 온다', view: FRONT, p: { n: 2, kv: 345, rain: true }, text: '날씨가 나쁘면 한계 고리가 줄어든다. 전계는 그대로인데 **바깥쪽 화살표가 고리를 넘는다.** 코로나 임계전압은 맑은 날보다 낮다.' },
  { title: '네 가닥이면 넉넉하다', view: SIDE, p: { n: 4, kv: 345, rain: true }, text: '네 가닥은 비가 와도 여유가 있다. 전압이 높을수록 소도체를 많이 쓴다.' },
];

/** 가닥 수를 늘리면 겉면의 전계가 낮아져 코로나가 사라진다 */
export default function BundleField() {
  const { step, p, change, guide } = useGuided(STEPS);
  const e = maxField(p.n, phaseVolt(p.kv));
  const lim = limitOf(p.rain);
  const on = e > lim;
  return (
    <FigFrame title="전선 둘레의 전계">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.82} label="단도체와 복도체 겉면의 전계를 화살표로 그린 3D 그림" />
          <div className="fig-body">
            <p className="legend-row">
              <span>{`g 최대 ${e.toFixed(1)} kV/cm`}</span>
              <span>{`g 한계 ${lim.toFixed(1)} kV/cm`}</span>
              <span style={{ color: on ? 'var(--bad)' : 'var(--ok)' }}>{on ? '코로나가 생긴다' : '코로나가 없다'}</span>
            </p>
            <p className="fig-note">{`선간전압 ${p.kv} kV, `}선간거리 8 m, 반지름 1.5 cm의 연선, 소도체 간격 40 cm로 셈했다. 한계는 21.1에 연선의 겉면계수 0.85를 곱한 17.9 kV/cm이고, 비가 오면 0.8을 더 곱해 14.3이다. 전선은 실제보다 굵게 그렸다. 화살표 길이는 전계의 크기(실효값)이고, 한계를 넘은 것은 굵게 그렸다.</p>
            <Guide {...guide} />
            <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="소도체 수" options={[{ value: 1, label: '1가닥' }, { value: 2, label: '2가닥' }, { value: 4, label: '4가닥' }]} value={p.n} onChange={(n) => change({ n: n as Count })} />
              <Seg label="날씨" options={[{ value: false, label: '맑음' }, { value: true, label: '비' }]} value={p.rain} onChange={(rain) => change({ rain })} />
              <Slider label="선간전압" min={154} max={400} step={1} value={p.kv} onChange={(kv) => change({ kv })} format={(v) => `${v} kV`} />
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
