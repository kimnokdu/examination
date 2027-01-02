import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { band, ROWS, type Band, type System } from './volts.math';

const SYSTEMS = [{ value: 'dc750', label: '직류 750 V' }, { value: 'dc1500', label: '직류 1,500 V' }, { value: 'ac25', label: '교류 25 kV' }, { value: 'ac50', label: '교류 50 kV' }] as const;
/** 막대의 처음, 끝, 한 칸 */
const RANGE: Record<System, [number, number, number]> = {
  dc750: [400, 1400, 10], dc1500: [800, 2800, 10], ac25: [16000, 41000, 500], ac50: [32000, 82000, 1000],
};
const [TOP, BOTTOM] = [16, 258];
const volts = (v: number) => `${v.toLocaleString('en-US')} V`;

function says(system: System, b: Band, v: number): string {
  const ac = system.startsWith('ac');
  if (b === 'steady') return '최저 영구 전압 이상, 최고 영구 전압 이하다. 무한정 이어져도 되는 범위다.';
  if (b === 'dip') return '최저 비영구 전압의 띠다. 지속시간이 2분 이하로 예상되는 낮은 전압이다.';
  if (b === 'peak') {
    return ac ? '최고 비영구 전압의 띠다. 무한정 지속되는 전압이 아니다. 교류의 지속시간은 조문에 따로 없다.' : '최고 비영구 전압의 띠다. 지속시간이 5분 이하로 예상되는 높은 전압이다.';
  }
  if (b === 'low') return ac ? '최저 비영구 전압보다 낮다. 표의 범위 밖이다.' : '최저 영구 전압보다 낮다. 직류 표에는 최저 비영구 전압이 없다.';
  const regen = system === 'dc750' && v <= 1000 ? ' 다만 회생제동이면 1,000 V의 최고 비영구 전압은 허용 가능하다.' : '';
  return `최고 비영구 전압을 넘었다.${v >= ROWS[system].over ? ' 장기 과전압의 값에 이르렀다.' : ''}${regen}`;
}

/** 영구 전압과 비영구 전압의 띠: 어떤 전압이 계속 이어져도 되고 어떤 전압은 잠깐만인가 */
export default function VoltBand() {
  const [system, setSystem] = useState<System>('dc1500');
  const [v, setV] = useState(ROWS.dc1500.nominal);
  const r = ROWS[system];
  const [lo, hi, step] = RANGE[system];
  const y = (u: number) => BOTTOM - ((u - lo) / (hi - lo)) * (BOTTOM - TOP);
  const b = band(system, v);
  const marks = [
    { v: r.over, name: '장기 과전압' },
    { v: r.peak, name: '최고 비영구' },
    { v: r.max, name: '최고 영구' },
    { v: r.nominal, name: '공칭' },
    { v: r.min, name: '최저 영구' },
    ...(r.dip ? [{ v: r.dip, name: '최저 비영구' }] : []),
  ];
  // 이름표가 붙지 않게 위에서부터 16 px 씩은 띄운다
  let last = -Infinity;
  const tags = marks.map((m) => { last = Math.max(y(m.v), last + 17); return { ...m, at: last }; });
  const zone = (from: number, to: number, color: string, opacity: number) => <rect x={92} y={y(to)} width={54} height={y(from) - y(to)} fill={color} opacity={opacity} />;
  return (
    <FigFrame title="영구 전압과 비영구 전압">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 272" role="img" aria-label="전차선로 전압의 최저, 공칭, 최고 값을 세로 눈금에 놓은 그림">
            {zone(r.min, r.max, 'var(--ok)', 0.3)}
            {r.dip !== undefined && zone(r.dip, r.min, 'var(--accent)', 0.3)}
            {zone(r.max, r.peak, 'var(--accent)', 0.45)}
            {zone(r.peak, hi, 'var(--bad)', 0.16)}
            <rect x={92} y={TOP} width={54} height={BOTTOM - TOP} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            {tags.map((m) => (
              <g key={m.name}>
                <path d={`M92 ${y(m.v)}H156L168 ${m.at}H174`} fill="none" stroke="var(--muted)" strokeWidth={m.name === '공칭' ? 2 : 1} />
                <text x={180} y={m.at + 4} fontSize="12" fill="var(--text)">{`${m.name} ${volts(m.v)}`}</text>
              </g>
            ))}
            <path d={`M84 ${y(v)}L74 ${y(v) - 6}V${y(v) + 6}Z`} fill="var(--accent)" />
            <path d={`M84 ${y(v)}H146`} stroke="var(--accent)" strokeWidth={2.6} />
            <text x={68} y={y(v) + 5} fontSize="13" textAnchor="end" fill="var(--accent)">{volts(v)}</text>
          </svg>
          <div className="fig-body">
            <Seg label="전기방식과 공칭전압" options={SYSTEMS} value={system} onChange={(s) => { setSystem(s); setV(ROWS[s].nominal); }} />
            <Slider label="전압" min={lo} max={hi} step={step} value={v} onChange={setV} format={volts} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>{says(system, b, v)}</p>
            <p className="fig-note">
              직류는 평균값, 교류는 실효값이다. 교류 50 kV는 급전선과 전차선 사이의 공칭전압이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
