import { useRef } from 'react';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { faceCount, polarization } from './polarize.math';
import type { PolarizeParams } from './polarize.scene';

const scene = () => import('./polarize.scene');
const FRONT = { az: 14, el: 16, dist: 12.4 };
const SIDE = { az: 34, el: 20, dist: 12.4 };
const KINDS = [{ value: 'turn', label: '분자가 돌아섬' }, { value: 'stretch', label: '+와 −가 벌어짐' }] as const;
const STEPS: { title: string; text: string; p: PolarizeParams; view: typeof FRONT }[] = [
  { title: '전계가 없다', p: { s: 0, kind: 'turn' }, view: FRONT, text: '분자 하나하나는 +와 −가 어긋난 쌍극자지만 방향이 제각각이다. 모두 더하면 0이라 겉에 남는 전하가 없다.' },
  { title: '전계를 건다', p: { s: 0.5, kind: 'turn' }, view: FRONT, text: '쌍극자의 +끝이 −판 쪽으로 조금씩 돌아선다. 양 겉면에 지워지지 않은 전하가 남기 시작한다.' },
  { title: '더 세게 건다', p: { s: 1, kind: 'turn' }, view: SIDE, text: '전계를 2배로 하면 가지런한 정도도, 겉면의 분극전하도 2배다. 속에서는 이웃의 +와 −가 지운다.' },
  { title: '원자가 늘어난다', p: { s: 1, kind: 'stretch' }, view: SIDE, text: '막대를 0으로 내리면 보이는 회색 알처럼 겹친 +와 −도 전계가 벌린다. 생긴 쌍극자는 처음부터 전계 쪽이다.' },
];

/** 전계를 키우면 쌍극자가 가지런해지고, 그 정도만큼 양 겉면에 분극전하가 남는다 */
export default function Polarize() {
  const host = useRef<HTMLElement>(null);
  const { step, p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="전계 속에서 정렬하는 쌍극자" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={step.view} big={big} aspect={0.82} label="두 판 사이의 유전체 속 쌍극자 열여덟 개와 양 겉면의 분극전하를 그린 3D 그림" />
          <div className="fig-body">
            <Guide {...guide} />
            <Slider label="전계 E" min={0} max={1} step={0.25} value={p.s} onChange={(s) => change({ s })} format={(x) => `${Math.round(x * 100)}%`} />
            <Seg label="분극의 모습" options={KINDS} value={p.kind} onChange={(kind) => change({ kind })} />
            <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />+전하</span><span><i style={{ background: 'var(--pole-s)' }} />−전하</span><span><i style={{ background: 'var(--ph-a)' }} />전계</span></p>
            <p className="fig-note">{`${p.kind === 'turn' ? `정렬한 정도(cos θ의 평균) ${polarization(p.s).toFixed(2)}` : `벌어진 정도(막대 끝의 ${Math.round(p.s * 100)}%)`}, 한 겉면의 분극전하 ${faceCount(p.s)}알. 실제보다 크게 그렸다. 진전하는 그리지 않았다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
