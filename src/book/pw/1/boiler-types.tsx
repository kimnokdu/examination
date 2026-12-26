import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

const WATER = 'var(--pole-s)';
const STEAM = 'var(--ph-c)';
const HEAT = 'var(--ph-a)';
const PERIOD = 6;
type Kind = 'natural' | 'forced' | 'once';
const NOTE: Record<Kind, string> = {
  natural: '가열되는 상승관에는 거품이 섞여 가볍고, 가열하지 않는 강수관의 물은 무겁다. 이 밀도 차만으로 물이 돈다. 압력이 높아져 물과 증기의 밀도가 비슷해지면 도는 힘이 약해진다.',
  forced: '강수관에 순환펌프를 달아 억지로 돌린다. 밀도 차가 작은 고압에서도 잘 돌고, 관을 가늘게 할 수 있다.',
  once: '펌프로 밀어 넣은 물이 긴 관을 한 번 지나며 데워지고, 끓고, 과열된다. 물을 돌리지 않으므로 드럼이 없다. 임계압력보다 높은 압력에서도 쓸 수 있다.',
};
const DOWN = 'M122 52 V168';
const RISER = 'M122 168 H222 V52';
const ONCE = 'M58 168 H250 V136 H170 V104 H250 V72 H170 V36 H262';

function Picture({ clock, kind }: { clock: Clock; kind: Kind }) {
  const at = (useTime(clock) / PERIOD) * 180;
  const once = kind === 'once';
  return (
    <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label={once ? '펌프의 물이 한 번 지나가며 증기가 되는 관류보일러' : '드럼, 강수관, 상승관으로 물이 도는 보일러'}>
      <rect x={158} y={24} width={104} height={160} rx={6} fill={HEAT} fillOpacity={0.12} stroke={HEAT} strokeWidth={1.2} />
      <text x={270} y={120} fontSize="12" fill={HEAT}>가열하는</text>
      <text x={270} y={135} fontSize="12" fill={HEAT}>화로</text>
      {once ? (
        <>
          <path d={ONCE} fill="none" stroke="var(--muted)" strokeWidth={9} strokeLinejoin="round" opacity={0.35} />
          <Flow d="M58 168 H250 V136 H170 V104 H210" at={at} color={WATER} r={3} />
          <Flow d="M210 104 H250 V72 H170 V36 H262" at={at} color={STEAM} r={3} />
          <path d="M20 168 H40" stroke={WATER} strokeWidth={4} />
          <text x={16} y={156} fontSize="12" fill={WATER}>급수</text>
          <text x={350} y={20} fontSize="12" textAnchor="end" fill={STEAM}>증기를 터빈으로</text>
          <path d="M262 36 H320 M312 30 L321 36 L312 42" fill="none" stroke={STEAM} strokeWidth={2.5} />
          <circle cx={50} cy={168} r={12} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
          <path d="M57 168 L45 161 V175 Z" fill="var(--text)" />
          <text x={50} y={196} fontSize="12" textAnchor="middle">급수펌프</text>
          <text x={16} y={80} fontSize="12">드럼 없음</text>
        </>
      ) : (
        <>
          <path d={`${DOWN} ${RISER.replace('M122 168', '')}`} fill="none" stroke="var(--muted)" strokeWidth={9} strokeLinejoin="round" opacity={0.35} />
          <Flow d={DOWN} at={at} color={WATER} r={3} />
          <Flow d="M122 168 H222 V128" at={at} color={WATER} r={3} />
          <Flow d="M222 128 V52" at={at} color={STEAM} r={3} gap={24} />
          <Flow d="M222 128 V52" at={at + 12} color={WATER} r={2.4} gap={24} />
          <rect x={98} y={22} width={148} height={32} rx={16} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />
          <path d="M103 42 H241" stroke={WATER} strokeWidth={6} opacity={0.6} />
          <text x={172} y={35} fontSize="12" textAnchor="middle">드럼</text>
          <path d="M40 38 H94 M86 32 L95 38 L86 44" fill="none" stroke={WATER} strokeWidth={2.5} />
          <text x={16} y={24} fontSize="12" fill={WATER}>급수</text>
          <path d="M248 38 H320 M312 32 L321 38 L312 44" fill="none" stroke={STEAM} strokeWidth={2.5} />
          <text x={350} y={20} fontSize="12" textAnchor="end" fill={STEAM}>증기를 과열기로</text>
          <text x={112} y={100} fontSize="12" textAnchor="end">강수관</text>
          <text x={214} y={100} fontSize="12" textAnchor="end">상승관</text>
          {kind === 'forced' && (
            <>
              <circle cx={122} cy={134} r={12} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
              <path d="M122 141 L115 129 H129 Z" fill="var(--text)" />
              <text x={104} y={138} fontSize="12" textAnchor="end">순환펌프</text>
            </>
          )}
        </>
      )}
    </svg>
  );
}

/** 자연순환과 강제순환은 드럼에서 물과 증기를 갈라 물을 다시 돌리고, 관류는 한 번에 지나가서 드럼이 없다 */
export default function BoilerTypes() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [kind, setKind] = useState<Kind>('natural');
  return (
    <FigFrame title="보일러 속의 물은 어떻게 도는가" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="보일러 종류" options={[{ value: 'natural', label: '자연순환' }, { value: 'forced', label: '강제순환' }, { value: 'once', label: '관류' }]} value={kind} onChange={setKind} />
          <Picture clock={clock} kind={kind} />
          <TimeBar clock={clock} format={(q) => `${(q * PERIOD).toFixed(1)}초`} />
          <p className="fig-note">{NOTE[kind]}</p>
        </div>
      )}
    </FigFrame>
  );
}
