import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { exactDb, lineDb, type Factor } from './freq.math';

const NAME: Record<Factor, string> = { integ: '1/(jω)', diff: 'jω', lag1: '1/(1+jω)', lag2: '1/[(jω)²+2ζ(jω)+1]' };
const s = makeScale({ x0: 40, x1: 346, y0: 22, y1: 208 }, [-1, 1], [-40, 30]);
const fix = (v: number) => minus((Math.abs(v) < 0.05 ? 0 : v).toFixed(1));

/** 꺾은선 어림은 꺾임주파수 가까이에서만 참 곡선과 벌어지고, 2차 요소는 그 차이를 ζ 가 정한다는 것을 알게 된다 */
export default function BodeAsymptote() {
  const [f, setF] = useState<Factor>('lag1');
  const [zeta, setZeta] = useState(0.2);
  const [q, setQ] = useState(0);
  const w = 10 ** q;
  const [exact, line] = [exactDb(f, w, zeta), lineDb(f, w)];
  const y = (v: number) => s.y(Math.max(-40, Math.min(30, v)));
  return (
    <FigFrame title="꺾은선 어림과 참 곡선">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label={`${NAME[f]} 의 이득곡선과 꺾은선 어림`}>
            <Axes s={s} xTicks={[-1, 0, 1]} yTicks={[-40, -20, 0, 20]} yLabel="이득 (dB)" xLabel="ω (rad/s)" fmtX={(v) => String(10 ** v)} />
            <line x1={40} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--muted)" />
            <path d={s.path((v) => lineDb(f, 10 ** v), -1, 1, 400)} fill="none" stroke="var(--ph-b)" strokeWidth={2} strokeDasharray="7 4" />
            <path d={s.path((v) => exactDb(f, 10 ** v, zeta), -1, 1, 400)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
            <line x1={s.x(q)} y1={22} x2={s.x(q)} y2={208} stroke="var(--muted)" strokeDasharray="3 3" />
            <circle cx={s.x(q)} cy={y(line)} r={4} fill="var(--ph-b)" />
            <circle cx={s.x(q)} cy={y(exact)} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <p className="legend-row" aria-live="polite">
            <span><i style={{ background: 'var(--ph-a)' }} />참<output>{fix(exact)} dB</output></span>
            <span><i className="dash" style={{ background: 'var(--ph-b)' }} />꺾은선<output>{fix(line)} dB</output></span>
            <span>차이<output>{fix(exact - line)} dB</output></span>
          </p>
          <Seg label="요소" options={[{ value: 'integ', label: '적분' }, { value: 'diff', label: '미분' }, { value: 'lag1', label: '1차 지연' }, { value: 'lag2', label: '2차 지연' }]} value={f} onChange={setF} />
          <Slider label="log ω" min={-1} max={1} step={0.05} value={q} onChange={setQ} format={(v) => `ω ${(10 ** v).toFixed(2)}`} />
          {f === 'lag2' && <Slider label="감쇠비 ζ" min={0.1} max={1} step={0.05} value={zeta} onChange={setZeta} format={(v) => v.toFixed(2)} />}
          <p className="fig-note">{`${NAME[f]}의 꺾임주파수${f === 'integ' || f === 'diff' ? '는 없다. 기울기가 처음부터 끝까지 같다.' : '는 1 rad/s이다. 어림은 그 왼쪽에서 0 dB, 오른쪽에서 곧은 비탈이다.'}`}</p>
        </div>
      )}
    </FigFrame>
  );
}
