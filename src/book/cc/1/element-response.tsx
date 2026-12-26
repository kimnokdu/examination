import { useRef, useState } from 'react';
import { RichText } from '../../../components/RichText';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { input, output, SLOPE, WN, type Element, type Input } from './transfer.math';

const INPUTS: { kind: Input; name: string }[] = [{ kind: 'step', name: '계단 입력' }, { kind: 'ramp', name: '램프 입력 0.5t' }];
const END = 6;
const TOP = 3;
const num = (v: number) => String(Number(v.toFixed(2)));
/** 두 자리로 적되 −0.00 은 0.00 으로 */
const two = (v: number) => minus((Math.abs(v) < 0.005 ? 0 : v).toFixed(2));
const ELEMENTS: Record<Element, { name: string; label: string; min: number; max: number; step: number; init: number; tex: (v: number) => string }> = {
  gain: { name: '비례', label: '이득 K', min: 0.5, max: 2, step: 0.25, init: 1.5, tex: (v) => `${num(v)}` },
  diff: { name: '미분', label: '이득 K', min: 0.5, max: 2, step: 0.25, init: 1.5, tex: (v) => `${num(v)}s` },
  integ: { name: '적분', label: '이득 K', min: 0.5, max: 2, step: 0.25, init: 1, tex: (v) => `\\dfrac{${num(v)}}{s}` },
  lag1: { name: '1차', label: '시정수 τ', min: 0.25, max: 2, step: 0.25, init: 1, tex: (v) => `\\dfrac{1}{1+${v === 1 ? '' : num(v)}s}` },
  lag2: { name: '2차', label: '감쇠비 ζ', min: 0.2, max: 1.6, step: 0.2, init: 0.4, tex: (v) => `\\dfrac{${WN * WN}}{s^2+${num(2 * v * WN)}s+${WN * WN}}` },
  dead: { name: '부동작', label: '늦는 시간 T_d', min: 0.5, max: 2, step: 0.25, init: 1, tex: (v) => `e^{-${v === 1 ? '' : num(v)}s}` },
};

/** 요소를 바꾸면 같은 입력이 곱해지고, 기울기가 되고, 쌓이고, 늦어지는 것을 알게 된다 */
export default function ElementResponse() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [el, setEl] = useState<Element>('lag1');
  const [values, setValues] = useState<Partial<Record<Element, number>>>({});
  const e = ELEMENTS[el];
  const v = values[el] ?? e.init;
  const t = clock.phase * END;
  const s = makeScale({ x0: 30, x1: 340, y0: 24, y1: 110 }, [0, END], [-0.3, TOP]);
  const clipped = INPUTS.some(({ kind }) => output(el, kind, v, END) > TOP);
  return (
    <FigFrame title="요소의 입력과 출력" host={host}>
      {() => (
        <div className="fig-body">
          <p className="fig-note" style={{ textAlign: 'center', minHeight: '3.2em' }}>
            <RichText text={`$G(s)=${e.tex(v)}$`} />
          </p>
          <p className="legend-row">
            <span><i className="dash" style={{ background: 'var(--text)' }} />입력</span>
            <span><i style={{ background: 'var(--ph-a)' }} />출력</span>
          </p>
          {INPUTS.map(({ kind, name }) => {
            const out = (u: number) => output(el, kind, v, u);
            const x = (u: number) => input(kind, u);
            const impulse = el === 'diff' && kind === 'step';
            const y = out(t);
            return (
              <div key={kind}>
                <svg className="viz-svg" viewBox="0 0 360 128" role="img" aria-label={`${name}의 입력과 출력을 같은 시간축에 그린 그래프`}>
                  <Axes s={s} xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={[0, 1, 2, 3]} />
                  <text x={30} y={14} fontSize="12" fill="var(--text)">{name}</text>
                  <text x={340} y={14} fontSize="12" textAnchor="end" fill="var(--text)">{`입력 ${two(x(t))}, 출력 ${two(y)}`}</text>
                  <line x1={30} y1={s.y(0)} x2={340} y2={s.y(0)} stroke="var(--muted)" />
                  <path d={s.path(x, 0, END, 600)} fill="none" stroke="var(--text)" strokeWidth={1.8} strokeDasharray="6 4" />
                  <path d={s.path(out, 0, END, 600)} fill="none" stroke="var(--ph-a)" strokeWidth={2.8} />
                  {impulse && (
                    <>
                      <Arrow x1={s.x(0) + 2} y1={s.y(0)} x2={s.x(0) + 2} y2={26} color="var(--ph-a)" width={3} />
                      <text x={96} y={14} fontSize="12" fill="var(--ph-a)">{`임펄스(넓이 ${num(v)})`}</text>
                    </>
                  )}
                  <line x1={s.x(t)} y1={24} x2={s.x(t)} y2={110} stroke="var(--muted)" strokeDasharray="3 3" />
                  {x(t) <= TOP && <circle cx={s.x(t)} cy={s.y(x(t))} r={4} fill="var(--text)" stroke="var(--surface)" strokeWidth={1.5} />}
                  {y <= TOP && <circle cx={s.x(t)} cy={s.y(y)} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />}
                </svg>
              </div>
            );
          })}
          <TimeBar clock={clock} format={(q) => `${(q * END).toFixed(1)} s`} label="시간" />
          <Seg label="요소" options={(Object.keys(ELEMENTS) as Element[]).map((k) => ({ value: k, label: ELEMENTS[k].name }))} value={el} onChange={setEl} />
          <Slider label={e.label} min={e.min} max={e.max} step={e.step} value={v} onChange={(n) => setValues((m) => ({ ...m, [el]: n }))} format={(n) => (el === 'dead' || el === 'lag1' ? `${num(n)} s` : num(n))} />
          <p className="fig-note">{`가로는 시간(s)이다. 램프의 기울기는 ${SLOPE}다. 1차, 2차, 부동작 요소의 이득은 1이다.${el === 'diff' ? ' 임펄스 화살표의 높이는 크기가 아니다.' : ''}${clipped ? ` 선은 눈금 ${TOP}에서 잘랐다. 출력은 그 뒤에도 계속 커진다.` : ''}`}</p>
        </div>
      )}
    </FigFrame>
  );
}
