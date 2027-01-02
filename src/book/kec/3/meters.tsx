import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { meters, type Case, type Place } from './station.math';

const PLACES = [{ value: 'gen', label: '발전소' }, { value: 'sub', label: '변전소' }, { value: 'comp', label: '조상기' }] as const;
const CASES: Record<Place, readonly { value: Case; label: string }[]> = {
  gen: [{ value: 'a', label: '1만 이하' }, { value: 'b', label: '1만 초과' }, { value: 'c', label: '40만 이상' }],
  sub: [{ value: 'a', label: '보통 변전소' }, { value: 'b', label: '전기철도용' }],
  comp: [{ value: 'a', label: '보통' }, { value: 'b', label: '계통보다 아주 작음' }],
};
const ASK: Record<Place, string> = { gen: '증기터빈 정격출력 (kW)', sub: '변전소의 종류', comp: '조상기의 용량' };
const NOTE: Record<Place, string> = {
  gen: '증기터빈 발전기의 진동은 정격출력 10,000 kW를 초과할 때 재고, 400,000 kW 이상이면 자동으로 기록한다. 계통에 다른 전원이 없거나 동기발전기 용량이 현저히 적으면 동기검정장치는 두지 않아도 된다.',
  sub: '전기철도용 변전소는 주요 변압기의 전압을 계측하는 장치를 두지 않아도 된다.',
  comp: '용량이 전력계통의 용량에 비해 현저히 적으면 동기검정장치를 두지 않아도 된다.',
};
const ROW = 38;

/** 어디를 재야 하는지는 장소마다 정해져 있고, 생략할 수 있는 것은 단서에 적힌 것뿐이다 */
export default function Meters() {
  const [place, setPlace] = useState<Place>('gen');
  const [which, setWhich] = useState<Case>('a');
  const rows = meters(place, which);
  return (
    <FigFrame title="무엇을 계측하는가">
      {() => (
        <>
          <div className="fig-body">
            <Seg label="장소" options={PLACES} value={place} onChange={(v) => { setPlace(v); setWhich('a'); }} />
            <p className="legend-row">{ASK[place]}</p>
            <Seg label={ASK[place]} options={CASES[place]} value={which} onChange={setWhich} />
          </div>
          <svg className="viz-svg" viewBox={`0 0 360 ${rows.length * ROW}`} role="img" aria-label={rows.map((r) => `${r.at} ${r.what}`).join(', ')}>
            {rows.map((r, i) => {
              const y = i * ROW + 2;
              const on = r.state === 'need';
              return (
                <g key={`${place}${i}`}>
                  <rect x={4} y={y} width={112} height={ROW - 6} rx={4} fill="none" stroke="var(--line)" />
                  <text x={60} y={y + 21} fontSize="12" textAnchor="middle" fill="var(--text)">{r.at}</text>
                  <line x1={116} y1={y + 16} x2={136} y2={y + 16} stroke={on ? 'var(--accent)' : 'var(--line)'} />
                  <circle cx={148} cy={y + 16} r={11} fill="none" stroke={on ? 'var(--accent)' : 'var(--muted)'} strokeWidth={on ? 2 : 1} strokeDasharray={on ? undefined : '3 2'} />
                  <text x={166} y={y + 21} fontSize="12.5" fill={on ? 'var(--text)' : 'var(--muted)'}>{r.what}</text>
                </g>
              );
            })}
          </svg>
          <div className="fig-body">
            <p className="fig-note" style={{ minHeight: '5em' }}>{`KEC 351.6. 점선 동그라미는 두지 않아도 되거나 해당이 없는 것이다. ${NOTE[place]}`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
