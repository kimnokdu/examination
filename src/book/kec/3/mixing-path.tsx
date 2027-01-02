import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { Sym } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { maxResistance, NUMERATOR, rise, safe, type Trip } from './mixing.math';

const TRIPS = [{ value: 'none', label: '일반(150)' }, { value: 'slow', label: '1초 초과 2초 이내(300)' }, { value: 'fast', label: '1초 이내(600)' }] as const;
/** 전류가 한 바퀴 도는 길: 중성점 → 접지저항 → 대지 → 정전용량 → 건전한 선 → 고압 권선 → 접촉점 → 저압 선 → 저압 권선 */
const LOOP = 'M96 168 V212 H330 V34 H44 V78 H200 L192 96 L208 106 L200 128 H96 V168';
const FULL = 1000; // 전압 막대의 끝 [V]
const bx = (v: number) => 24 + (Math.min(v, FULL) / FULL) * 312;

/** 혼촉하면 지락전류가 중성점 접지저항을 지나므로 저압 전로의 전위가 I_g·R 만큼 뜨고, 그 값을 정한 한도 아래로 두려면 R 이 작아야 한다 */
export default function MixingPath() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(2, host);
  const [r, setR] = useState(30);
  const [ig, setIg] = useState(5);
  const [trip, setTrip] = useState<Trip>('none');
  const u = rise(ig, r);
  const limit = NUMERATOR[trip];
  const ok = safe(ig, r, trip);
  const max = Math.round(maxResistance(ig, trip) * 10) / 10;
  return (
    <FigFrame title="혼촉 때의 전류 길" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 272" role="img" aria-label={`고압선이 저압선에 닿아 1선 지락전류 ${ig} A 가 중성점 접지저항 ${r} Ω 을 지난다. 대지전위 상승 ${u} V, 한도 ${limit} V`}>
            <g fill="none" stroke="var(--text)" strokeWidth={1.6}>
              <path d="M44 34 H330 M44 78 H262 M96 128 H262 M96 168 V128" />
            </g>
            <Sym kind="L" x={44} y={34} rot={90} len={44} />
            <Sym kind="L" x={96} y={128} rot={90} len={40} />
            <Sym kind="R" x={96} y={168} rot={90} len={44} />
            <Sym kind="C" x={330} y={34} rot={90} len={178} />
            <line x1={24} y1={212} x2={346} y2={212} stroke="var(--muted)" strokeWidth={2.5} />
            <path d="M200 78 L192 96 L208 106 L200 128" fill="none" stroke="var(--bad)" strokeWidth={3} />
            <circle cx={200} cy={78} r={3} fill="var(--bad)" />
            <circle cx={200} cy={128} r={3} fill="var(--bad)" />
            <circle cx={96} cy={168} r={3.5} fill="var(--bad)" />
            <Dots clock={clock} ig={ig} />
            <text x={64} y={26} fontSize="12" fill="var(--text)">건전한 고압선</text>
            <text x={112} y={70} fontSize="12" fill="var(--text)">고압선</text>
            <text x={262} y={132} fontSize="12" textAnchor="start" fill="var(--text)" dx={6}>저압선</text>
            <text x={214} y={107} fontSize="12" fill="var(--bad)">혼촉</text>
            <text x={24} y={112} fontSize="12" fill="var(--muted)">변압기</text>
            <text x={108} y={164} fontSize="12" fill="var(--bad)">{`중성점 ${u} V`}</text>
            <text x={108} y={196} fontSize="12" fill="var(--text)">{`R = ${r} Ω`}</text>
            <text x={320} y={160} fontSize="12" textAnchor="end" fill="var(--text)">대지정전용량</text>
            <text x={230} y={205} fontSize="12" fill="var(--muted)">대지</text>
            <text x={200} y={52} fontSize="12" textAnchor="middle" fill="var(--bad)">{svgSub(`I_g = ${ig} A`)}</text>
            <rect x={24} y={240} width={312} height={14} fill="var(--surface-2)" stroke="var(--line)" />
            <rect x={24} y={240} width={bx(u) - 24} height={14} fill={ok ? 'var(--accent)' : 'var(--bad)'} />
            <line x1={bx(limit)} y1={234} x2={bx(limit)} y2={258} stroke="var(--text)" strokeWidth={2} />
            <text x={bx(limit)} y={230} fontSize="12" textAnchor="middle" fill="var(--text)">{`한도 ${limit} V`}</text>
            <text x={24} y={270} fontSize="12" fill="var(--muted)">0</text>
            <text x={336} y={270} fontSize="12" textAnchor="end" fill="var(--muted)">{`${FULL} V`}</text>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Slider label="접지저항 R" min={5} max={100} step={5} value={r} onChange={setR} format={(v) => `${v} Ω`} />
            <Slider label="지락전류 I_g" min={2} max={10} step={1} value={ig} onChange={setIg} format={(v) => `${v} A`} />
            <Seg label="자동 차단" options={TRIPS} value={trip} onChange={setTrip} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>
              {`${ig} × ${r} = ${u} V, ${ok ? '한도 이하다' : '한도를 넘는다'}. R 은 ${max} Ω 이하라야 한다.`} 지락전류는 고압 선로가 정하므로 R 을 바꿔도 같다고 본다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

/** 교류라서 점이 앞뒤로 흔들린다. 흔들리는 폭은 지락전류에 비례한다 */
function Dots({ clock, ig }: { clock: ReturnType<typeof useClock>; ig: number }) {
  useTime(clock);
  return <Flow d={LOOP} at={ig * 4 * Math.sin(2 * Math.PI * clock.phase)} gap={22} color="var(--bad)" />;
}
