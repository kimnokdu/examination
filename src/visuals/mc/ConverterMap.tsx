import { useState } from 'react';
import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { Arrow } from '../common/Arrow';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { pick?: 'converter' | 'inverter' | 'chopper' | 'cyclo' | string };

const DEVICES = [
  { value: 'converter', label: '컨버터', text: '컨버터: 교류 → 직류 (정류기)' },
  { value: 'inverter', label: '인버터', text: '인버터: 직류 → 교류 (전동기 속도 제어, 태양광)' },
  { value: 'chopper', label: '초퍼', text: '초퍼: 직류 → 크기가 다른 직류' },
  { value: 'cyclo', label: '사이클로컨버터', text: '사이클로컨버터: 교류 → 주파수가 다른 교류' },
];
const [AC, DC, CY, R] = [86, 274, 138, 42];

type Look = { color: string; width: number };

/** 원 위에서 나와 자기에게 돌아오는 고리 */
function Loop({ x, color, width }: Look & { x: number }) {
  const y = CY - R + 3;
  // 끝의 접선 방향 (-18, 44) 으로 화살촉
  const len = Math.hypot(18, 44);
  const [ux, uy] = [-18 / len, 44 / len];
  const [tx, ty] = [x + 16, y];
  const [bx, by] = [tx - 10 * ux, ty - 10 * uy];
  return (
    <g>
      <path d={`M${x - 16} ${y} C${x - 38} ${y - 50} ${x + 38} ${y - 50} ${bx} ${by}`} fill="none" stroke={color} strokeWidth={width} />
      <polygon points={`${tx},${ty} ${bx - 5 * uy},${by + 5 * ux} ${bx + 5 * uy},${by - 5 * ux}`} fill={color} stroke="none" />
    </g>
  );
}

export default function ConverterMap({ pick: pickProp = 'inverter', focus }: Props) {
  const [pick, setPick] = useSyncedState(pickProp);
  // 버튼을 누른 뒤에는 고른 장치를, 그 전에는 해설 단계의 강조를 따른다
  const [clicked, setClicked] = useState(false);
  const active = focus?.length && !clicked ? focus : [pick];
  const look = (key: string) => emph(active, key, 'var(--muted)', 1.8);
  const size = (key: string) => (isFocus(active, key) ? 15 : 12);
  const label = (key: string, x: number, y: number, text: string) => (
    <text x={x} y={y} fontSize={size(key)} textAnchor="middle" fill={look(key).color}>{text}</text>
  );
  const rim = Math.sqrt(R * R - 28 * 28);
  const sine = Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${(AC - 22 + 1.1 * i).toFixed(1)} ${(CY + 16 - 10 * Math.sin((2 * Math.PI * i) / 40)).toFixed(1)}`).join(' ');
  return (
    <Figure
      viewBox="0 0 360 240"
      title="전력변환 장치의 입력과 출력"
      caption={DEVICES.find((d) => d.value === pick)?.text ?? '입력과 출력의 종류로 이름이 정해진다'}
      controls={<Seg label="장치" options={DEVICES} value={pick} onChange={(v) => { setPick(v); setClicked(true); }} />}
    >
      <circle cx={AC} cy={CY} r={R} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <circle cx={DC} cy={CY} r={R} fill="none" stroke="currentColor" strokeWidth={1.6} />
      <text x={AC} y={CY - 10} fontSize="13" textAnchor="middle">교류 AC</text>
      <text x={DC} y={CY - 10} fontSize="13" textAnchor="middle">직류 DC</text>
      <path d={sine} fill="none" stroke="var(--cc)" strokeWidth={2} />
      <line x1={DC - 22} y1={CY + 14} x2={DC + 22} y2={CY + 14} stroke="var(--cc)" strokeWidth={2.4} />
      <Arrow x1={AC + rim} y1={CY - 28} x2={DC - rim} y2={CY - 28} color={look('converter').color} width={look('converter').width} head={11} />
      <Arrow x1={DC - rim} y1={CY + 28} x2={AC + rim} y2={CY + 28} color={look('inverter').color} width={look('inverter').width} head={11} />
      {label('converter', (AC + DC) / 2, CY - 38, '컨버터(정류기)')}
      {label('inverter', (AC + DC) / 2, CY + 50, '인버터')}
      <Loop x={DC} {...look('chopper')} />
      <Loop x={AC} {...look('cyclo')} />
      {label('chopper', DC, CY - 92, '초퍼')}
      {label('cyclo', AC, CY - 92, '사이클로컨버터')}
    </Figure>
  );
}
