import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { CAPACITIES, protection, type Device, type Verdict } from './station.math';

const OPTS = [{ value: 'gen', label: '발전기' }, { value: 'tr', label: '변압기' }, { value: 'bank', label: '커패시터' }, { value: 'comp', label: '조상기' }] as const;
const WORD: Record<Verdict, string> = { trip: '자동차단', either: '차단 또는 경보', warn: '경보', one: '둘 중 하나', or: '또는 이것', none: '정함 없음' };
const NOTE: Record<Device, string> = {
  gen: 'KEC 351.3의 1. 여기의 용량은 발전기의 kVA다. 증기터빈의 베어링은 출력 kW로 따로 정한다.',
  tr: 'KEC 351.4의 뱅크용량. 내부 고장 때 전원인 발전기를 자동 정지하면 그 발전기 전로의 차단 장치는 두지 않아도 된다.',
  bank: 'KEC 351.5. 전력용 커패시터와 분로리액터의 뱅크용량. "둘 중 하나"는 내부 고장이나 과전류 어느 쪽에 동작하는 장치든 된다는 뜻이다. 15,000 kVA 이상은 조문이 "내부 고장 및 과전류, 또는 과전압"이라 적는다. 과전압은 "또는"으로 붙어 있다.',
  comp: 'KEC 351.5. 조문은 조상기를 "무효 전력 보상 장치"라 부른다.',
};
const ROW = 44;
/** 수와 단위 사이는 줄이 갈라지지 않게 붙인다 */
const kvaText = (v: number) => `${v.toLocaleString('en-US')}\u00a0kVA`;

/** 기기의 용량이 경계를 넘을 때마다 자동으로 끊어야 하는 이상이 늘고, 초과와 이상에 따라 경계의 값 자체가 들기도 빠지기도 한다 */
export default function Protection() {
  const [device, setDevice] = useState<Device>('gen');
  const [at, setAt] = useState<Record<Device, number>>({ gen: 3, tr: 1, bank: 1, comp: 1 });
  const list = CAPACITIES[device];
  const kva = list[at[device]];
  const rows = protection(device, kva);
  return (
    <FigFrame title="용량에 따라 달라지는 보호장치">
      {() => (
        <>
          <div className="fig-body">
            <Seg label="기기" options={OPTS} value={device} onChange={setDevice} />
            <Slider label="용량" min={0} max={list.length - 1} step={1} value={at[device]} onChange={(i) => setAt({ ...at, [device]: i })} format={() => kvaText(kva)} />
          </div>
          <svg className="viz-svg" viewBox={`0 0 360 ${5 * ROW + 6}`} role="img" aria-label={`${kvaText(kva)}: ${rows.map((r) => `${r.name} ${WORD[r.verdict]}`).join(', ')}`}>
            {rows.map((r, i) => {
              const on = r.verdict !== 'none';
              const y = i * ROW + 3;
              return (
                <g key={`${r.name}${r.when}`}>
                  <rect x={4} y={y} width={352} height={ROW - 6} rx={6} fill="var(--accent)" fillOpacity={on ? 0.1 : 0} stroke={on ? 'var(--accent)' : 'var(--line)'} />
                  <text x={12} y={y + 16} fontSize="12.5" fill={on ? 'var(--text)' : 'var(--muted)'}>{r.name}</text>
                  <text x={12} y={y + 32} fontSize="12" fill="var(--muted)">{r.when}</text>
                  <text x={348} y={y + 24} fontSize="13" textAnchor="end" fontWeight={on ? 700 : 400} fill={r.verdict === 'none' ? 'var(--muted)' : r.verdict === 'warn' ? 'var(--text)' : 'var(--accent)'}>{WORD[r.verdict]}</text>
                </g>
              );
            })}
          </svg>
          <div className="fig-body">
            <p className="fig-note" style={{ minHeight: '8.4em' }}>{NOTE[device]}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
