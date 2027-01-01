import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { brake, RANGE, type Brake } from './start-brake.math';

const s = makeScale({ x0: 40, x1: 344, y0: 24, y1: 194 }, [0, 1.6], [-250, 180]);
const LABEL: Record<Brake, string> = { motor: '전동', regen: '회생', plug: '역상', dc: '직류(발전)' };
const NOTE: Record<Brake, string> = {
  motor: '회전자가 자계보다 느리다. 토크가 도는 방향과 같다.',
  regen: '짐이 끌어 회전자가 자계보다 빠르다. 토크는 반대가 되고 전력이 전원으로 돌아간다.',
  plug: '두 선을 바꾸어 자계를 거꾸로 돌렸다. 전원의 전력과 축의 동력이 모두 2차의 열이 된다.',
  dc: '전원을 끊고 1차에 직류를 흘려 멈춘 자계를 만든다. 축의 동력만 2차의 열이 된다.',
};
const START: Record<Brake, number> = { motor: 0.9, regen: 1.1, plug: 0.9, dc: 0.5 };
const kw = (w: number) => (Math.round(w / 100) / 10);
const curve = (mode: Brake) => s.path((n) => brake(mode, n).T, RANGE[mode][0], mode === 'regen' ? 1.3 : 1);

/** 세 제동이 각각 토크 곡선의 어느 자리를 쓰고, 에너지가 어디로 가는지 알게 된다 */
export default function BrakeCurve() {
  const [mode, setMode] = useState<Brake>('regen');
  const [n, setN] = useState(START.regen);
  const b = brake(mode, n);
  const [lo, hi] = [RANGE[mode][0], mode === 'regen' ? 1.3 : 1];
  const [supply, shaft] = [kw(b.supply), kw(b.shaft)];
  return (
    <FigFrame title="제동할 때의 토크">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 228" role="img" aria-label="회전속도에 따른 토크. 가로축 아래가 도는 방향과 반대인 제동 토크">
            <Axes s={s} xTicks={[0, 0.5, 1, 1.5]} yTicks={[-200, -100, 0, 100]} xLabel="회전속도 N / N_s" yLabel="토크 [N·m]" />
            <path d={`M${s.x(0)} ${s.y(0)}H${s.x(1.6)}`} stroke="var(--text)" strokeWidth={1} />
            <path d={`M${s.x(1)} ${s.y(180)}V${s.y(-250)}`} stroke="var(--muted)" strokeDasharray="4 4" />
            {mode !== 'motor' && <path d={curve('motor')} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="5 4" />}
            <path d={curve(mode)} fill="none" stroke="var(--force)" strokeWidth={2.6} />
            <circle cx={s.x(n)} cy={s.y(b.T)} r={5} fill="var(--force)" />
          </svg>
          <p className="fig-note" aria-live="polite">{`토크 ${minus(Math.round(b.T))} N·m. ${supply > 0 ? `전원에서 ${supply} kW 가 들어온다.` : supply < 0 ? `전원으로 ${-supply} kW 가 돌아간다.` : '전원의 교류 전력은 오가지 않는다.'} ${shaft > 0 ? `축에서 ${shaft} kW 가 들어온다.` : shaft < 0 ? `축으로 ${-shaft} kW 가 나간다.` : ''} 2차의 열 ${Math.round((supply + shaft) * 10) / 10} kW.`}</p>
          <Seg label="방식" options={(Object.keys(LABEL) as Brake[]).map((v) => ({ value: v, label: LABEL[v] }))} value={mode} onChange={(v) => { setMode(v); setN(START[v]); }} />
          <Slider label="회전속도" min={lo} max={hi} step={0.05} value={n} onChange={setN} format={(v) => `${v.toFixed(2)} 배`} />
          <p className="fig-note">{NOTE[mode]} 직류 여자 손실과 1차 동손은 뺀 모형이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
