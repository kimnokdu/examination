import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { compensated, LINE } from './pf-line.math';

const plot = makeScale({ x0: 40, x1: 340, y0: 22, y1: 188 }, [0, 1400], [-0.25, 1.1]);
const before = compensated(0);
const CURVES = [
  { key: 'i', name: '전류', color: 'var(--flow)', dash: undefined },
  { key: 'drop', name: '전압강하', color: 'var(--text)', dash: '7 4' },
  { key: 'loss', name: '손실', color: 'var(--ph-a)', dash: '2 3' },
] as const;

/** 콘덴서를 키우면 전류·강하·손실이 줄다가, 지나치면 전류와 손실은 다시 늘고 전압은 거꾸로 오른다 */
export default function PfLine() {
  const [qc, setQc] = useState(350);
  const s = compensated(qc);
  const done = Math.abs(s.q) < 1;
  const state = done ? '역률이 1이다. 전류와 손실이 가장 작다.' : s.q > 0 ? '지상이 남아 있다.' : '과보상이다. 전류가 앞서 다시 늘어난다.';
  return (
    <FigFrame title="역률 개선의 효과">
      {() => (
        <>
          <p className="legend-row">
            {CURVES.map((c) => <span key={c.key}><i className={c.dash ? 'dash' : undefined} style={{ background: c.color }} />{c.name}</span>)}
          </p>
          <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="콘덴서 용량에 따른 전류, 전압강하, 손실의 변화">
            <Axes s={plot} xTicks={[0, 400, 800, 1200]} yTicks={[0, 0.5, 1]} xLabel="콘덴서 용량 [kvar]" yLabel="콘덴서가 없을 때 = 1" />
            <line x1={40} y1={plot.y(0)} x2={340} y2={plot.y(0)} stroke="var(--muted)" />
            {CURVES.map((c) => <path key={c.key} d={plot.path((v) => compensated(v)[c.key] / before[c.key])} fill="none" stroke={c.color} strokeWidth={2.2} strokeDasharray={c.dash} />)}
            <line x1={plot.x(qc)} y1={22} x2={plot.x(qc)} y2={188} stroke="var(--muted)" strokeDasharray="3 3" />
            {CURVES.map((c) => <circle key={c.key} cx={plot.x(qc)} cy={plot.y(s[c.key] / before[c.key])} r={3.5} fill={c.color} />)}
            <Txt x={plot.x(800)} y={18} color="var(--muted)">역률 1</Txt>
          </svg>
          <div className="fig-body">
            <Slider label="Q_c [kvar]" min={0} max={1400} step={50} value={qc} onChange={setQc} />
            <p className="fig-note">
              <strong>{`역률 ${s.pf.toFixed(3)}${!done && s.q < 0 ? '(진상)' : ''}, 피상전력 ${Math.round(s.s / 1000)} kVA`}</strong><br />
              {`전류 ${s.i.toFixed(1)} A, 강하 ${minus(s.drop.toFixed(1))} V, 손실 ${(s.loss / 1000).toFixed(1)} kW`}<br />
              {state}<br />
              {`3상 선로. 수전단 ${LINE.v / 1000} kV, 선 하나 ${LINE.r} + j${LINE.x} Ω, 부하 ${LINE.p / 1000} kW, 지상 역률 ${LINE.pf}.`}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
