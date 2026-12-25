import { useId, useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { gapField, INTER, neutralShift, poleFlux, TIP, type ReactionParams } from './armature-reaction.math';
import { TURN } from './dc-emf.math';

const scene = () => import('./armature-flux.scene');
const VIEW: View = { az: 16, el: 12, dist: 8.2 };
const G: ReactionParams = { main: true, load: 1, mode: 'generator', comp: false, inter: false };
const STEPS: { title: string; text: string; p: ReactionParams }[] = [
  { title: '무부하: 주자속만 있다', p: { ...G, load: 0 }, text: '전기자에 전류가 없으면 자속은 N극에서 S극으로 곧게 지난다. 중성축은 두 자극의 한가운데, 곧 **기하학적 중성축**에 있다.' },
  { title: '전기자 전류의 자속만 본다', p: { ...G, main: false }, text: '계자를 끄고 전기자에만 전류를 흘린 모습이다. 전기자는 전자석이 되어 주자속과 **직각인 쪽**으로 자속을 만든다. 발전기의 전류 방향에서는 전기자 속에서 위로 향한다.' },
  { title: '발전기: 도는 쪽으로 기운다', p: G, text: '두 자속을 더하면 비스듬히 기운다. 자극의 한쪽 끝은 자속이 몰리고 다른 쪽 끝은 성기다. 자속이 지나지 않는 **전기적 중성축이 도는 쪽으로** 옮겨 간다. 회색 선이 처음 자리다.' },
  { title: '전동기: 반대쪽으로 기운다', p: { ...G, mode: 'motor' }, text: '같은 쪽으로 도는 전동기는 전류가 반대다. 점과 ×가 모두 뒤바뀌고 전기자 자속도 뒤집힌다. 중성축은 **도는 쪽과 반대로** 옮겨 간다.' },
  { title: '보상권선을 넣는다', p: { ...G, comp: true }, text: '자극 면의 홈에, 마주 보는 전기자 도체와 **반대인 전류**를 흘린다. 자극 밑의 자속은 다시 고르다. 자극과 자극 사이는 아직 남아 중성축이 조금 어긋나 있다.' },
  { title: '보극까지 넣는다', p: { ...G, comp: true, inter: true }, text: '자극 사이에 작은 자극인 **보극**을 두어 남은 전기자 자속을 지운다. 중성축이 제자리로 돌아온다.' },
];
const S = makeScale({ x0: 30, x1: 350, y0: 18, y1: 94 }, [-90, 270], [-1.6, 1.6]);
const FLAT: ReactionParams = { ...G, load: 0 };

/** 공극의 자속밀도를 둘레를 따라 펼친 그래프 */
function GapGraph({ p }: { p: ReactionParams }) {
  const id = useId();
  const n = 90 + neutralShift(p);
  return (
    <svg className="viz-svg" viewBox="0 0 360 126" role="img" aria-label="공극의 자속밀도를 전기자 둘레를 따라 펼친 그래프">
      <clipPath id={id}><rect x={30} y={18} width={320} height={76} /></clipPath>
      {[[0, 'S극'], [180, 'N극']].map(([c, name]) => (
        <g key={name}>
          <rect x={S.x(Number(c) - TIP)} y={94} width={S.x(TIP) - S.x(-TIP)} height={9} fill={c === 0 ? 'var(--pole-s)' : 'var(--pole-n)'} opacity={0.8} />
          <text x={S.x(Number(c))} y={119} fontSize="12" textAnchor="middle" fill={c === 0 ? 'var(--pole-s)' : 'var(--pole-n)'}>{name}</text>
        </g>
      ))}
      {p.inter && <rect x={S.x(90 - INTER)} y={94} width={S.x(INTER) - S.x(-INTER)} height={9} fill="var(--m-iron)" />}
      <line x1={30} y1={S.y(0)} x2={350} y2={S.y(0)} stroke="var(--line)" strokeWidth={1.4} />
      <line x1={S.x(90)} y1={18} x2={S.x(90)} y2={94} stroke="var(--muted)" strokeDasharray="3 3" />
      {p.main && <line x1={S.x(n)} y1={18} x2={S.x(n)} y2={94} stroke="var(--ph-a)" strokeWidth={2.2} />}
      <g clipPath={`url(#${id})`} fill="none">
        {(p.load > 0 || !p.main) && <path d={S.path((d) => gapField(d, FLAT))} stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="5 4" />}
        <path d={S.path((d) => gapField(d, p), -90, 270, 360)} stroke="var(--ph-b)" strokeWidth={2.4} />
      </g>
      <text x={30} y={11} fontSize="12" fill="var(--muted)">공극의 자속밀도(전기자에서 나가면 위)</text>
    </svg>
  );
}

/** 전기자 전류가 주자속을 비틀어, 발전기에서는 중성축이 도는 쪽으로 전동기에서는 반대쪽으로 옮겨 간다 */
export default function ArmatureFlux() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(TURN, host);
  const { p, change, guide } = useGuided(STEPS);
  const shift = Math.round(neutralShift(p));
  const flux = Math.round(poleFlux(p) * 100);
  return (
    <FigFrame title="전기자 반작용과 중성축" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={p} clock={clock} view={VIEW} big={big} aspect={0.68} label="2극 직류기의 앞면에서 자력선이 전기자를 지나며 휘는 모습과 중성축을 보여 주는 3D 그림" />
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--ph-b)' }} />자속</span><span><i style={{ background: 'var(--flow)' }} />전류(점은 앞, ×는 뒤로)</span><span><i style={{ background: 'var(--ph-c)' }} />도는 쪽</span>{p.main && <span><i style={{ background: 'var(--ph-a)' }} />전기적 중성축</span>}</p>
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="전기자가 돈 각" />
            <GapGraph p={p} />
            {p.main && <p className="fig-note">중성축: {shift === 0 ? '제자리' : `도는 ${shift > 0 ? '쪽으로' : '쪽과 반대로'} ${Math.abs(shift)}°`}, 1극당 자속: {flux}%</p>}
            <Guide {...guide} />
            {guide.at > 1 && <details className="fig-more">
              <summary>직접 바꿔 보기</summary>
              <Seg label="기계" options={[{ value: 'generator', label: '발전기' }, { value: 'motor', label: '전동기' }]} value={p.mode} onChange={(mode) => change({ mode })} />
              <Slider label="전기자 전류" min={0.1} max={1} step={0.05} value={p.load} onChange={(load) => change({ load })} format={(v) => `${Math.round(v * 100)}%`} />
            </details>}
          </div>
        </>
      )}
    </FigFrame>
  );
}
