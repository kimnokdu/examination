import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale } from '../../../visuals/common/plot';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { HALF, at, breaking, type Kind } from './fuse.math';
import { ARC } from './switching.math';

const END = 0.012;
const top = makeScale({ x0: 8, x1: 352, y0: 18, y1: 120 }, [0, END], [-0.15, 1.15]);
const low = makeScale({ x0: 8, x1: 352, y0: 8, y1: 100 }, [0, END], [-1.15, 1.85]);
const KINDS: { value: Kind; label: string }[] = [{ value: 'limiting', label: '한류형' }, { value: 'expulsion', label: '비한류형' }];

/** 한류형 퓨즈는 큰 단락전류를 첫 파고값이 되기 전에 끊고, 비한류형은 전류 0점까지 흘려보낸다 */
export default function CurrentLimit() {
  const [kind, setKind] = useState<Kind>('limiting');
  const [rms, setRms] = useState(15);
  const b = breaking(kind, rms);
  const melt = Number((b.tm * 1000).toFixed(2));
  const arc = Number((b.arc * 1000).toFixed(2));
  const full = Math.SQRT2 * rms;
  const xm = top.x(b.tm);
  const xe = top.x(b.te);
  return (
    <FigFrame title="퓨즈가 끊는 전류의 파형">
      {() => (
        <div className="fig-body">
          <Seg label="퓨즈의 종류" options={KINDS} value={kind} onChange={setKind} />
          <Slider label="예상 단락전류(실효값)" min={2} max={25} step={1} value={rms} onChange={setRms} format={(v) => `${v} kA`} />
          <svg className="viz-svg" viewBox="0 0 360 132" role="img" aria-label="퓨즈가 없을 때의 전류와 실제로 흐르는 전류">
            <rect x={xm} y={top.y(1.15)} width={xe - xm} height={top.y(-0.15) - top.y(1.15)} fill={ARC} opacity={0.22} />
            <line x1={top.x(0)} y1={top.y(0)} x2={top.x(END)} y2={top.y(0)} stroke="var(--line)" />
            <path d={top.path((t) => Math.sin(Math.PI * (t / HALF)), 0, END, 480)} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="5 3" />
            <path d={top.path((t) => Math.max(0, at(kind, rms, t).i), 0, END, 960)} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
            <Txt x={352} y={12} anchor="end">전류(예상 파고값을 1로)</Txt>
            <Txt x={8} y={12} anchor="start">{`용단 ${melt.toFixed(2)} ms`}</Txt>
            <Txt x={360 - 8} y={130} anchor="end" color="var(--muted)">12 ms</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 112" role="img" aria-label="퓨즈 양단의 전압과 전원 전압">
            <rect x={xm} y={low.y(1.85)} width={xe - xm} height={low.y(-1.15) - low.y(1.85)} fill={ARC} opacity={0.22} />
            <line x1={low.x(0)} y1={low.y(0)} x2={low.x(END)} y2={low.y(0)} stroke="var(--line)" />
            <path d={low.path((t) => at(kind, rms, t).source, 0, END, 300)} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="5 3" />
            <path d={low.path((t) => at(kind, rms, t).v, 0, END, 960)} fill="none" stroke="var(--text)" strokeWidth={2} />
            <Txt x={352} y={104} anchor="end">퓨즈 양단 전압</Txt>
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--flow)' }} />실제 전류</span>
            <span><i className="dash" style={{ background: 'var(--muted)' }} />퓨즈가 없을 때</span>
            <span><i style={{ background: ARC }} />아크시간</span>
          </p>
          <p className="fig-note" style={{ minHeight: '6.4em' }}>
            용단 {melt.toFixed(2)} + 아크 {arc.toFixed(2)} = 차단 <strong>{(melt + arc).toFixed(2)} ms</strong>. 통과전류의 파고값은 <strong>{(b.peak * full).toFixed(1)} kA</strong>, 예상은 {full.toFixed(1)} kA다.
            {kind === 'expulsion' ? ' 전류 0점에서 꺼진다.' : b.peak < 1 ? ' 파고값이 되기 전에 꺾인다.' : ' 전류가 작아 파고값이 지난 뒤에 녹는다.'}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
