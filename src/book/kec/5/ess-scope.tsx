import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { applies, NAME, OVER, type Cell } from './ess.math';

const CELLS = [{ value: 'li', label: '리튬·나트륨' }, { value: 'lead', label: '납·니켈·바나듐' }, { value: 'flow', label: '흐름전지' }] as const;
const ROWS: Cell[] = ['li', 'lead', 'flow'];
const SHORT: Record<Cell, string> = { li: '리튬·나트륨', lead: '납·니켈·바나듐', flow: '흐름전지' };
const MORE: Record<Cell, string> = {
  li: '512.1: 열폭주 방지, 비상정지장치, CCTV, 이차전지실과 간격',
  lead: '512.2: CCTV를 두고 영상을 최소 7일 보관',
  flow: '512.3: 절연저항, 유출 감지와 중화, CCTV, 설치장소',
};
const x = (kwh: number) => 20 + kwh * 3.2;

/** 511은 이차전지를 쓰는 전기저장장치에 두루 붙고, 전지 종류마다 정한 용량을 초과하면 규정이 더 붙는다 */
export default function EssScope() {
  const [cell, setCell] = useState<Cell>('li');
  const [kwh, setKwh] = useState(20);
  const on = applies(cell, kwh);
  return (
    <FigFrame title="어느 규정이 더 붙는가">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label={`${NAME[cell]} ${kwh} kWh: ${OVER[cell]} kWh ${on ? '초과' : '이하'}`}>
            {ROWS.map((c, i) => {
              const y = 30 + i * 46;
              const sel = c === cell;
              return (
                <g key={c}>
                  <text x={20} y={y - 10} fontSize="12" fontWeight={sel ? 700 : 400} fill={sel ? 'var(--text)' : 'var(--muted)'}>{SHORT[c]}</text>
                  <rect x={x(0)} y={y} width={x(100) - x(0)} height={12} fill="var(--line)" />
                  <rect x={x(OVER[c])} y={y} width={x(100) - x(OVER[c])} height={12} fill="var(--accent)" fillOpacity={sel ? 0.75 : 0.25} />
                  <circle cx={x(OVER[c])} cy={y + 6} r={4} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2} />
                  <text x={340} y={y - 10} textAnchor="end" fontSize="12" fill="var(--accent)">{`${OVER[c]} kWh 초과`}</text>
                </g>
              );
            })}
            <path d={`M${x(kwh)} ${24 + ROWS.indexOf(cell) * 46}V${48 + ROWS.indexOf(cell) * 46}`} stroke="var(--text)" strokeWidth={3} />
            <text x={x(0)} y={160} fontSize="12" textAnchor="middle" fill="var(--muted)">0</text>
            <text x={x(50)} y={160} fontSize="12" textAnchor="middle" fill="var(--muted)">50</text>
            <text x={x(100)} y={160} fontSize="12" textAnchor="middle" fill="var(--muted)">100</text>
            <text x={340} y={178} fontSize="12" textAnchor="end" fill="var(--muted)">이차전지 용량 [kWh]</text>
          </svg>
          <Seg label="전지 종류" options={CELLS} value={cell} onChange={setCell} />
          <Slider label="용량" min={0} max={100} step={5} value={kwh} onChange={setKwh} format={(v) => `${v} kWh`} />
          <p className="fig-note" style={{ minHeight: '6.8em' }}>
            511의 공통 규정에 {on ? <>아래 규정이 <b>더 붙는다</b>.<br />{MORE[cell]}</> : <>{NAME[cell]}의 규정은 <b>더 붙지 않는다</b>. {OVER[cell]} kWh를 초과할 때부터다.</>}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
