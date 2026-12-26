import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { KINDS, opTime, type Kind } from './relay.math';

const S = makeScale({ x0: 40, x1: 346, y0: 24, y1: 208 }, [0, 10], [0, 10]);
const sec = (t: number) => String(Math.round(t * 100) / 100);
const DASH: Record<Kind, string | undefined> = { inst: '2 3', definite: '7 4', inverse: '2 5', idmt: undefined };
const NOTES: Record<Kind, string> = {
  inst: '정정값을 넘으면 곧바로 동작한다. 전류가 커도, 레버를 바꿔도 시간은 같다.',
  definite: '전류의 크기와 상관없이 정해 둔 시간 뒤에 동작한다.',
  inverse: '전류가 클수록 빨리 동작한다.',
  idmt: '탭 배수 5까지는 반한시이고, 그보다 크면 시간이 일정하다.',
};

/** 네 가지 한시특성은 전류(탭 배수)가 커질 때 동작 시간이 어떻게 달라지는지로 갈린다 */
export default function TimeCurve() {
  const [kind, setKind] = useState<Kind>('idmt');
  const [m, setM] = useState(3);
  const [lever, setLever] = useState(10);
  const t = opTime(m, lever, kind);
  const above = t !== null && t > 10;
  const curve = (k: Kind) => S.path((x) => opTime(x, lever, k) ?? NaN, 1.001, 10, 450);
  return (
    <FigFrame title="한시특성 곡선">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 244" role="img" aria-label="가로축은 탭 배수, 세로축은 동작 시간인 그래프">
            <Axes s={S} xTicks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} yTicks={[0, 2, 4, 6, 8, 10]} xLabel="탭 배수" yLabel="동작 시간(초)" />
            <line x1={S.x(1)} y1={24} x2={S.x(1)} y2={208} stroke="var(--muted)" strokeDasharray="3 3" />
            {KINDS.filter((k) => k.value !== kind).map((k) => <path key={k.value} d={curve(k.value)} fill="none" stroke="var(--muted)" strokeWidth={1.3} strokeDasharray={DASH[k.value]} />)}
            <path d={curve(kind)} fill="none" stroke="var(--text)" strokeWidth={3} />
            <line x1={S.x(m)} y1={24} x2={S.x(m)} y2={208} stroke="var(--line)" strokeWidth={2} />
            {t !== null && !above && (
              <>
                <line x1={S.x(0)} y1={S.y(t)} x2={S.x(m)} y2={S.y(t)} stroke="var(--line)" strokeWidth={2} />
                <circle cx={S.x(m)} cy={S.y(t)} r={5} fill="var(--text)" />
              </>
            )}
            {above && <path d={`M${S.x(m) - 6} 34 L${S.x(m)} 24 L${S.x(m) + 6} 34 Z`} fill="var(--text)" />}
          </svg>
          <div className="fig-body">
            <Seg label="특성" options={KINDS} value={kind} onChange={setKind} />
            <Slider label="탭 배수" min={0.5} max={10} step={0.1} value={m} onChange={setM} format={(v) => String(v)} />
            <Slider label="시간 레버" min={1} max={10} step={1} value={lever} onChange={setLever} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>
              <strong>{t === null ? '동작하지 않는다(탭 배수 1 이하).' : `동작 시간 ${sec(t)}초${above ? ' (그래프 위로 벗어남)' : ''}`}</strong><br />{NOTES[kind]}
            </p>
            <p className="fig-note">굵은 선이 고른 특성이다. 나머지는 가는 선으로, 긴 점선이 정한시, 짧은 점선이 반한시, 바닥의 선이 순한시, 실선이 반한시성 정한시다. 모양을 보이는 모형이라 실제 값은 계전기마다 다르다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
