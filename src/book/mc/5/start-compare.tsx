import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { startRatios, type Method } from './start-brake.math';

const NOTES: Record<Method, string> = {
  direct: '전원에 바로 잇는다. 이 값이 견주는 기준이다.',
  yd: '권선을 Y 로 이어 기동하고 Δ 로 바꾼다. 탭을 고를 수 없다.',
  reactor: '직렬 리액터가 전압을 나누어 갖는다. 전원 전류와 전동기 전류가 같다.',
  comp: '단권변압기로 전압을 낮춘다. 전원 전류는 변압기의 비만큼 더 작다.',
  soft: '사이리스터의 위상제어로 전압을 서서히 올린다. 첫 전압이 a 배일 때의 값이다.',
};

/** 같은 전압을 걸어도 방식에 따라 전원에서 끌어오는 전류가 다르다는 것을 알게 된다 */
export default function StartCompare() {
  const [method, setMethod] = useState<Method>('comp');
  const [a, setA] = useState(0.65);
  const r = startRatios(method, a);
  const rows = [
    ['전동기에 거는 전압', r.voltage, 'text'],
    ['전동기 권선의 전류', r.motor, 'm-copper'],
    ['전원에서 끌어오는 전류', r.line, 'flow'],
    ['기동토크', r.torque, 'force'],
  ] as const;
  const tapped = method === 'reactor' || method === 'comp' || method === 'soft';
  return (
    <FigFrame title="기동 방식 견주기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 204" role="img" aria-label="직입 기동을 100%로 본 전압, 전류, 토크의 막대">
            {rows.map(([name, value, color], i) => {
              const y = i * 50;
              return (
                <g key={name} fill={`var(--${color})`}>
                  <text x={12} y={y + 20} fontSize="14">{name}</text>
                  <text x={348} y={y + 20} fontSize="14" textAnchor="end">{`${Math.round(100 * value)}%`}</text>
                  <rect x={12} y={y + 28} width={336} height={13} fill="var(--line)" />
                  <rect x={12} y={y + 28} width={336 * value} height={13} />
                </g>
              );
            })}
          </svg>
          <Seg label="방식" options={[{ value: 'direct', label: '직입' }, { value: 'yd', label: 'Y-Δ' }, { value: 'reactor', label: '리액터' }, { value: 'comp', label: '보상기' }, { value: 'soft', label: '소프트' }]} value={method} onChange={setMethod} />
          {tapped && <Slider label="전압의 비 a" min={0.5} max={0.8} step={0.05} value={a} onChange={setA} format={(v) => `${Math.round(v * 100)}%`} />}
          <p className="fig-note">{NOTES[method]} 직입 기동을 100%로 보았다. Y-Δ 의 전압과 전류는 권선 하나의 값이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
