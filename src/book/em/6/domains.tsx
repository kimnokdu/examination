import { useMemo } from 'react';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { magnetization, WALL } from './domains.math';
import type { DomainParams } from './domains.scene';

const scene = () => import('./domains.scene');
const FRONT: View = { az: 14, el: 12, dist: 10.4 };
const SIDE: View = { az: 34, el: 22, dist: 10.8 };
const STEPS: { title: string; text: string; p: DomainParams; view: View }[] = [
  { title: '자구가 서로 지운다', view: FRONT, p: { h: 0 }, text: '바늘 하나가 원자 자석이고, N극 쪽 끝이 그 자석이 향하는 쪽이다. 한 **자구** 안에서는 가지런하지만 네 자구의 방향이 달라 합은 **0**이다.' },
  { title: '자벽이 옮겨 간다', view: SIDE, p: { h: 0.25 }, text: '자계를 걸면 자계에 가까운 방향의 자구(칠한 자리)가 이웃을 끌어들인다. 경계인 **자벽**이 밀려나며 J가 빨리 자란다.' },
  { title: '한 자구가 된다', view: FRONT, p: { h: WALL }, text: '덩이 전체가 한 방향이 되었다. 다만 결정이 자화되기 쉬운 방향은 자계와 30°쯤 어긋나 있다.' },
  { title: '돌아서 포화', view: FRONT, p: { h: 1 }, text: '더 센 자계가 바늘을 돌려 자계와 나란히 한다. 모두 나란해지면 J는 더 자라지 못한다. 이것이 **자기포화**다.' },
];

const S = makeScale({ x0: 44, x1: 344, y0: 16, y1: 76 }, [0, 1], [0, 1]);
const CURVE = Array.from({ length: 201 }, (_, i) => `${i ? 'L' : 'M'}${S.x(i / 200).toFixed(1)} ${S.y(magnetization(i / 200)).toFixed(1)}`).join('');

/** 자화는 자벽이 옮겨 가고 방향이 돌며 자라고, 모두 나란해지면 멈춘다 */
export default function Domains() {
  const { step, p, change, guide } = useGuided(STEPS);
  const params = useMemo(() => ({ h: p.h }), [p.h]);
  const m = magnetization(p.h);
  return (
    <FigFrame title="자구와 자화">
      {(big) => (
        <>
          <Stage scene={scene} params={params} view={step.view} big={big} aspect={0.74} label="강자성체 속 원자 자석을 바늘로 그린 3D 그림. 외부 자계를 키우면 자구의 경계가 옮겨 가고 바늘이 가지런해진다" />
          <div className="fig-body">
            <svg className="viz-svg" viewBox="0 0 360 96" role="img" aria-label="외부 자계에 따른 자화의 세기">
              <path d="M44 10V76H348" fill="none" stroke="var(--muted)" strokeWidth={1.2} />
              <path d={`M44 ${S.y(1)}H344`} fill="none" stroke="var(--line)" strokeDasharray="4 4" />
              <path d={CURVE} fill="none" stroke="var(--ph-c)" strokeWidth={2} />
              <circle cx={S.x(p.h)} cy={S.y(m)} r={5} fill="var(--ph-c)" stroke="none" />
              <g fontSize="12" fill="var(--muted)">
                <text x={4} y={20}>포화</text>
                <text x={4} y={80}>J = 0</text>
                <text x={344} y={92} textAnchor="end">외부 자계 H</text>
                <text x={344} y={62} textAnchor="end" fill="var(--text)">{`J는 포화의 ${Math.round(m * 100)}%`}</text>
              </g>
            </svg>
            <Slider label="외부 자계" min={0} max={1} step={0.01} value={p.h} onChange={(h) => change({ h })} format={(v) => `${Math.round(v * 100)}%`} />
            <Guide {...guide} />
            <p className="fig-note">아주 줄인 모형이다. 가로축의 눈금에는 뜻이 없고, 곡선의 계단은 크게 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
