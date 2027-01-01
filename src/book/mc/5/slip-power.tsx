import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { P2, slipPower, type Slip } from './speed-control.math';

const NOTE: Record<Slip, string> = {
  resistor: '2차의 전력을 저항에서 열로 버린다.',
  scherbius: '2차의 전력을 전력변환기로 전원 주파수에 맞추어 전원에 돌려준다.',
  kramer: '2차의 전력을 직류로 바꾸어 같은 축의 직류전동기를 돌린다.',
};
const WHERE: Record<Slip, string> = { resistor: '바깥 저항의 열', scherbius: '전원으로 되돌림', kramer: '직류전동기로' };

/** 슬립만큼의 전력을 버리느냐 되돌리느냐에 따라 효율과 토크가 달라지는 것을 알게 된다 */
export default function SlipPower() {
  const [way, setWay] = useState<Slip>('resistor');
  const [s, setS] = useState(0.3);
  const q = slipPower(way, s);
  const box = (x: number, y: number, name: string) => (
    <g>
      <rect x={x} y={y} width={104} height={40} rx={6} fill="var(--surface)" stroke="var(--text)" />
      <text x={x + 52} y={y + 25} fontSize="13" textAnchor="middle">{name}</text>
    </g>
  );
  const kw = (v: number) => `${v.toFixed(1)} kW`;
  return (
    <FigFrame title="슬립의 몫은 어디로 가는가">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 216" role="img" aria-label={`2차 입력 ${P2} kW 가 축 출력과 슬립 전력으로 나뉜다. 슬립 전력은 ${WHERE[way]}`}>
            {box(8, 40, '전원')}
            {box(128, 40, '유도전동기')}
            {box(248, 40, '부하(축)')}
            <Arrow x1={112} y1={52} x2={127} y2={52} color="var(--flow)" width={4} head={10} />
            <Arrow x1={232} y1={60} x2={247} y2={60} color="var(--force)" width={4} head={10} />
            <text x={60} y={24} fontSize="12" textAnchor="middle" fill="var(--flow)">{svgSub(`P_2 ${kw(P2)}`)}</text>
            <text x={300} y={24} fontSize="12" textAnchor="middle" fill="var(--force)">{`축 ${kw(q.shaft)}`}</text>
            <Arrow x1={180} y1={81} x2={180} y2={143} color="var(--flow)" width={2.5} head={10} />
            <text x={172} y={116} fontSize="12" textAnchor="end" fill="var(--flow)">{svgSub(`sP_2 ${kw(q.slip)}`)}</text>
            {box(128, 144, way === 'resistor' ? '저항(열)' : way === 'scherbius' ? '전력변환기' : '직류전동기')}
            {way === 'scherbius' && (
              <g>
                <path d="M128 164H60V92" fill="none" stroke="var(--flow)" strokeWidth={2.5} />
                <Arrow x1={60} y1={100} x2={60} y2={81} color="var(--flow)" width={2.5} head={10} />
                <text x={60} y={186} fontSize="12" textAnchor="middle" fill="var(--flow)">{`되돌림 ${kw(q.back)}`}</text>
              </g>
            )}
            {way === 'kramer' && (
              <g>
                <path d="M232 164H300V92" fill="none" stroke="var(--force)" strokeWidth={2.5} />
                <Arrow x1={300} y1={100} x2={300} y2={81} color="var(--force)" width={2.5} head={10} />
                <text x={300} y={186} fontSize="12" textAnchor="middle" fill="var(--force)">{`축에 ${kw(q.helper)}`}</text>
              </g>
            )}
            <text x={180} y={208} fontSize="12" textAnchor="middle" fill="var(--muted)">{WHERE[way]}</text>
          </svg>
          <p className="legend-row"><span>{`전원에서 순수하게 ${kw(q.fromGrid)}`}</span><span>{`효율 ${Math.round(100 * q.efficiency)}%`}</span><span>{`토크 ${q.torque.toFixed(2)}배`}</span></p>
          <Seg label="방식" options={[{ value: 'resistor', label: '2차 저항' }, { value: 'scherbius', label: '세르비우스' }, { value: 'kramer', label: '크레머' }]} value={way} onChange={setWay} />
          <Slider label="슬립 s" min={0.05} max={0.5} step={0.05} value={s} onChange={setS} format={(v) => v.toFixed(2)} />
          <p className="fig-note">{htmlSub(`${NOTE[way]} P_2 는 ${P2} kW 로 두고 손실은 모두 뺐다. 토크는 s = 0 일 때의 값에 견준 것이다.`)}</p>
        </div>
      )}
    </FigFrame>
  );
}
