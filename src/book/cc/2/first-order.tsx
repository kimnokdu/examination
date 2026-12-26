import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { first, testInput, type Test } from './response.math';

const END = 6;
const SAY: Record<Test, (tau: number) => string> = {
  impulse: (tau) => `처음 값이 1/τ = ${(1 / tau).toFixed(2)}에서 시작해 사라진다. 곡선 아래 넓이는 τ와 상관없이 1이다. 화살표의 높이는 크기를 뜻하지 않는다.`,
  step: (tau) => `t = τ = ${tau} s에서 끝값의 63.2 %에 이른다. 처음 기울기로 곧장 가면 τ초에 1에 닿는다.`,
  ramp: (tau) => `한참 뒤에는 입력과 같은 빠르기로 오르지만 τ = ${tau} s만큼 뒤처진다.`,
};

/** 같은 1차계라도 입력에 따라 응답이 다르고, 어느 응답이든 빠르기는 시정수 τ 하나가 정한다는 것을 알게 된다 */
export default function FirstOrder() {
  const [kind, setKind] = useState<Test>('step');
  const [tau, setTau] = useState(1);
  const top = kind === 'ramp' ? 6 : kind === 'impulse' ? 2 : 1.2;
  const s = makeScale({ x0: 34, x1: 340, y0: 22, y1: 176 }, [0, END], [0, top]);
  return (
    <FigFrame title="1차계에 시험 입력을 넣기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label="1차계의 시험 입력과 응답">
            <Axes s={s} xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={kind === 'ramp' ? [0, 2, 4, 6] : kind === 'impulse' ? [0, 1, 2] : [0, 0.5, 1]} yLabel="r(t), c(t)" xLabel="t (s)" />
            {kind === 'impulse'
              ? <path d={`M${s.x(0)} ${s.y(0)}V30M${s.x(0) - 5} 39L${s.x(0)} 30L${s.x(0) + 5} 39`} fill="none" stroke="var(--text)" strokeWidth={2.4} />
              : <path d={s.path((t) => testInput(kind, t), 0, END, 120)} fill="none" stroke="var(--text)" strokeWidth={1.8} strokeDasharray="6 4" />}
            <path d={s.path((t) => first(kind, tau, t), 0, END, 300)} fill="none" stroke="var(--ph-a)" strokeWidth={3} />
            {kind === 'step' && <path d={`M${s.x(0)} ${s.y(0)}L${s.x(tau)} ${s.y(1)}`} stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="3 3" fill="none" />}
            <line x1={s.x(tau)} y1={22} x2={s.x(tau)} y2={176} stroke="var(--muted)" strokeDasharray="3 3" />
            <circle cx={s.x(tau)} cy={s.y(first(kind, tau, tau))} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <p className="legend-row">
            <span><i className={kind === 'impulse' ? undefined : 'dash'} style={{ background: 'var(--text)' }} />{kind === 'impulse' ? '입력(t = 0의 충격)' : '입력'}</span>
            <span><i style={{ background: 'var(--ph-a)' }} />출력</span>
          </p>
          <p className="fig-note" aria-live="polite" style={{ minHeight: '3.2em' }}>{htmlSub(SAY[kind](tau))}</p>
          <Seg label="입력" options={[{ value: 'impulse', label: '임펄스' }, { value: 'step', label: '단위 계단' }, { value: 'ramp', label: '램프' }]} value={kind} onChange={setKind} />
          <Slider label="시정수 τ" min={0.5} max={2} step={0.25} value={tau} onChange={setTau} format={(v) => `${v} s`} />
        </div>
      )}
    </FigFrame>
  );
}
