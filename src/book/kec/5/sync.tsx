import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { gapVoltage, meets, SYNC, type Band } from './link.math';

const BANDS = [{ value: 'small', label: '500 이하' }, { value: 'middle', label: '500 초과' }, { value: 'large', label: '1,500 초과' }] as const;
const FREQS = [0.1, 0.2, 0.3, 0.4].map((v) => ({ value: v, label: `${v} Hz` }));
const [OX, OY, R] = [46, 128, 250];
const tip = (len: number, deg: number): [number, number] => [OX + len * Math.cos((deg * Math.PI) / 180), OY - len * Math.sin((deg * Math.PI) / 180)];

/** 두 전압의 크기와 각이 어긋나면 그만큼의 전압이 접속하는 곳에 걸리고, 허용하는 어긋남은 용량이 클수록 좁다 */
export default function Sync() {
  const [band, setBand] = useState<Band>('middle');
  const [df, setDf] = useState(0.1);
  const [dv, setDv] = useState(4);
  const [angle, setAngle] = useState(18);
  const limit = SYNC.find((b) => b.id === band)!;
  const ok = meets(band, df, dv, angle);
  const len = (R * (100 - dv)) / 100;
  const end = tip(len, angle);
  const grid = tip(R, 0);
  const rows = [
    { name: '주파수 차', now: `${df} Hz`, max: `${limit.df} Hz`, ok: ok.df },
    { name: '전압 차', now: `${dv}%`, max: `${limit.dv}%`, ok: ok.dv },
    { name: '위상각 차', now: `${angle}°`, max: `${limit.angle}°`, ok: ok.angle },
  ];
  return (
    <FigFrame title="맞춰야 하는 세 가지">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label={`전압 차 ${dv}%, 위상각 차 ${angle}°이면 두 전압의 벡터 차는 ${gapVoltage(dv, angle).toFixed(1)}%`}>
            <Arrow x1={OX} y1={OY} x2={grid[0]} y2={grid[1]} color="var(--text)" width={2.6} />
            <Arrow x1={OX} y1={OY} x2={end[0]} y2={end[1]} color="var(--accent)" width={2.6} />
            {gapVoltage(dv, angle) > 1 && <Arrow x1={grid[0]} y1={grid[1]} x2={end[0]} y2={end[1]} color="var(--bad)" width={2.6} />}
            <text x={grid[0]} y={OY + 17} fontSize="12" textAnchor="end" fill="var(--text)">계통 전압</text>
            <text x={20} y={32} fontSize="12" fill="var(--accent)">분산형전원 전압(비스듬한 화살표)</text>
            <text x={352} y={14} fontSize="12" textAnchor="end" fill="var(--bad)">{`두 전압의 차 ${gapVoltage(dv, angle).toFixed(1)}%`}</text>
          </svg>
          <div className="table-wrap">
          <table>
            <thead><tr><th>항목</th><th>지금</th><th>표의 값</th><th>판정</th></tr></thead>
            <tbody>
              {rows.map((x) => <tr key={x.name}><td>{x.name}</td><td>{x.now}</td><td>{x.max}</td><td style={{ color: x.ok ? 'var(--ok)' : 'var(--bad)' }}>{x.ok ? '만족' : '벗어남'}</td></tr>)}
            </tbody>
          </table>
          </div>
          <p className="fig-note" style={{ minHeight: '3.4em' }}>{`발전용량 합계 ${limit.name} kVA: ${ok.all ? '세 가지가 모두 표의 값 안이다.' : '벗어난 것이 있어 조건을 채우지 못한다.'}`}</p>
          <Seg label="발전용량 합계(kVA)" options={BANDS} value={band} onChange={setBand} />
          <Seg label="주파수 차" options={FREQS} value={df} onChange={setDf} />
          <Slider label="전압 차" min={0} max={12} step={1} value={dv} onChange={setDv} format={(v) => `${v}%`} />
          <Slider label="위상각 차" min={0} max={25} step={1} value={angle} onChange={setAngle} format={(v) => `${v}°`} />
          <p className="fig-note">단추의 "1,500 초과"는 20,000 kVA 미만까지다. 전압 차는 분산형전원이 더 낮은 쪽만 그렸다.</p>
        </div>
      )}
    </FigFrame>
  );
}
