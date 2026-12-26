import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Seg } from '../../../visuals/common/Seg';
import { Arrow } from '../../../visuals/common/Arrow';
import { Round } from '../../../visuals/common/symbols';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';

const STATES = [{ value: false, label: '평소(정격전류)' }, { value: true, label: '끝을 단락' }];
/** 상전압 100 % 의 막대 길이 */
const FULL = 200;
const X = 100;
function Line({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="var(--text)" strokeWidth={1.5} />;
}
const num = (v: number) => String(Math.round(v * 10) / 10);

/** %Z 는 정격전류의 강하가 상전압의 몇 %인가이고, 단락하면 전류가 100/%Z 배가 된다 */
export default function PzDrop() {
  const [pz, setPz] = useState(10);
  const [short, setShort] = useState(false);
  const drop = short ? 100 : pz;
  const times = short ? 100 / pz : 1;
  return (
    <FigFrame title="%Z와 단락전류">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="전원, 임피던스 Z, 끝에 부하가 있거나 단락된 한 상의 회로와 강하, 전류의 막대">
            <Line d="M40 46 V28 H136 M216 28 H300 M300 74 H40 V62" />
            <Round x={40} y={54} r={12} mark="~" />
            <text x={18} y={59} fontSize="13" textAnchor="middle">E</text>
            <rect x={136} y={17} width={80} height={22} rx={3} fill="none" stroke="var(--text)" strokeWidth={1.6} />
            <text x={176} y={33} fontSize="13" textAnchor="middle">Z</text>
            {short
              ? <><Line d="M300 28 V74" /><path d="M308 34 L298 50 H308 L298 68" fill="none" stroke="var(--bad)" strokeWidth={2.2} /><text x={316} y={56} fontSize="12" fill="var(--bad)">단락</text></>
              : <><Line d="M300 28 V38 M300 64 V74" /><rect x={290} y={38} width={20} height={26} fill="none" stroke="var(--text)" strokeWidth={1.4} /><text x={316} y={56} fontSize="12">부하</text></>}
            <Arrow x1={62} y1={28} x2={116} y2={28} color="var(--flow)" width={short ? 4 : 2.4} />
            <text x={88} y={18} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub(short ? 'I_s' : 'I_n')}</text>

            <text x={X - 8} y={114} fontSize="12" textAnchor="end">상전압 E</text>
            <rect x={X} y={103} width={FULL} height={14} fill="var(--text)" />
            <text x={X + FULL + 8} y={114} fontSize="12">100%</text>
            <text x={X - 8} y={144} fontSize="12" textAnchor="end">Z의 강하</text>
            <rect x={X} y={133} width={FULL} height={14} fill="none" stroke="var(--line)" />
            <rect x={X} y={133} width={(FULL * drop) / 100} height={14} fill="var(--text)" opacity={0.55} />
            <text x={X + FULL + 8} y={144} fontSize="12">{num(drop)}%</text>

            <text x={X - 8} y={180} fontSize="12" textAnchor="end" fill="var(--flow)">전류</text>
            <rect x={X} y={169} width={(FULL * times) / 50} height={14} fill="var(--flow)" />
            <text x={X + (FULL * times) / 50 + 8} y={180} fontSize="12" fill="var(--flow)">{svgSub(`${num(times)} I_n`)}</text>
            {[1, 10, 20, 30, 40, 50].map((t) => (
              <g key={t}>
                <line x1={X + (FULL * t) / 50} y1={190} x2={X + (FULL * t) / 50} y2={194} stroke="var(--muted)" />
                <text x={X + (FULL * t) / 50} y={208} fontSize="11" textAnchor="middle" fill="var(--muted)">{t}</text>
              </g>
            ))}
            <line x1={X} y1={190} x2={X + FULL} y2={190} stroke="var(--muted)" />
            <text x={X - 8} y={208} fontSize="11" textAnchor="end" fill="var(--muted)">{svgSub('I_n의 배수')}</text>
          </svg>
          <div className="fig-body">
            <Seg label="회로의 상태" options={STATES} value={short} onChange={setShort} />
            <Slider label="%Z" min={2} max={20} step={0.5} value={pz} onChange={setPz} format={(v) => `${v}%`} />
            <p className="fig-note">{short
              ? <>상전압이 모두 Z에 걸린다. 강하가 {pz}%에서 100%가 되었으니 전류도 {num(100 / pz)}배다.</>
              : <>정격전류가 흐를 때 Z에서 상전압의 {pz}%가 떨어진다. 이 %가 %Z다.</>}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
