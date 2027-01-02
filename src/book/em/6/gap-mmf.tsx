import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { CIRCUIT, mmf } from './circuit.math';

const XMAX = 4000;
const S = makeScale({ x0: 36, x1: 346, y0: 28, y1: 190 }, [0, XMAX], [0, 1.8]);
const num = (v: number) => Math.round(v).toLocaleString('ko-KR');
const curve = (f: (B: number) => number) => `M${Array.from({ length: 171 }, (_, i) => i / 100).filter((B) => f(B) <= XMAX).map((B) => `${S.x(f(B)).toFixed(1)} ${S.y(B).toFixed(1)}`).join('L')}`;

/** 같은 B 를 얻는 기자력은 철의 몫(곡선)과 공극의 몫(곧은 선)의 합이라, 공극이 넓으면 공극 몫이 대부분이 된다 */
export default function GapMmf() {
  const [lg, setLg] = useState(1);
  const [B, setB] = useState(1.2);
  const m = mmf(B, lg);
  const [total, core] = [Math.round(m.total), Math.round(m.core)];
  return (
    <FigFrame title="공극 길이와 필요한 기자력">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label="기자력 NI에 따른 자속밀도 B. 점선은 철만 있을 때, 실선은 공극까지 있을 때이고 가로 막대가 철의 몫과 공극의 몫이다">
            <Axes s={S} xTicks={[0, 1000, 2000, 3000, 4000]} yTicks={[0, 0.5, 1, 1.5]} xLabel="기자력 NI [AT]" yLabel="B [T]" />
            <path d={curve((b) => mmf(b, lg).core)} stroke="var(--ph-b)" strokeWidth={2} strokeDasharray="5 4" fill="none" />
            <path d={curve((b) => mmf(b, lg).total)} stroke="var(--ph-b)" strokeWidth={2.8} fill="none" />
            <path d={`M${S.x(0)} ${S.y(B)}H${S.x(m.core)}`} stroke="var(--ph-a)" strokeWidth={7} fill="none" />
            <path d={`M${S.x(m.core)} ${S.y(B)}H${S.x(m.total)}`} stroke="var(--ph-c)" strokeWidth={7} fill="none" />
            <circle cx={S.x(m.total)} cy={S.y(B)} r={5} fill="var(--accent)" />
            <path d={`M${S.x(m.total)} ${S.y(B)}V${S.y(0)}`} stroke="var(--muted)" strokeDasharray="3 3" fill="none" />
          </svg>
          <p className="legend-row"><span style={{ color: 'var(--ph-a)' }}>▬ 철의 몫</span> <span style={{ color: 'var(--ph-c)' }}>▬ 공극의 몫</span> 점선은 철만, 실선은 합</p>
          <Slider label="공극 [mm]" min={0} max={2} step={0.1} value={lg} onChange={setLg} format={(v) => v.toFixed(1)} />
          <Slider label="B [T]" min={0.2} max={1.6} step={0.1} value={B} onChange={setB} format={(v) => v.toFixed(1)} />
          <p className="fig-note">철 {num(core)} + 공극 {num(total - core)} = <strong>{num(total)} AT</strong>. {CIRCUIT.N}번 감은 코일이면 {(total / CIRCUIT.N).toFixed(3)} A다.</p>
          <p className="fig-note">철의 길이 {CIRCUIT.lc} m, 1.8 T에서 포화하는 철로 두고 누설과 퍼짐은 뺐다.</p>
        </div>
      )}
    </FigFrame>
  );
}
