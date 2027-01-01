import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { joint } from './underground.math';

const VOLTS = [{ value: 'low', label: '저압' }, { value: 'high', label: '고압' }] as const;
const SPOTS = [{ value: 'water', label: '접속점이 수면 위' }, { value: 'land', label: '육상' }, { value: 'landRoad', label: '도로 위' }] as const;
const M = 26; // 1 m
const BASE = 190; // 수면·지표

/** 물 위의 전선과 가공전선을 잇는 곳은 사람 손과 배가 닿지 않게 높이 붙이고, 그 높이는 자리와 전압이 정한다 */
export default function WaterLine() {
  const [volt, setVolt] = useState<'low' | 'high'>('low');
  const [spot, setSpot] = useState<'water' | 'land' | 'landRoad'>('water');
  const h = joint(volt, spot);
  const y = BASE - h * M;
  const wet = spot === 'water';
  const pole = wet ? 190 : 96;
  return (
    <FigFrame title="수상전선로와 가공전선로의 접속점">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 236" role="img" aria-label={`접속점 높이 ${h} m 이상`}>
            <rect x={140} y={BASE} width={220} height={30} fill="var(--accent)" fillOpacity={0.18} />
            <rect x={0} y={BASE} width={140} height={30} fill="var(--muted)" fillOpacity={0.3} />
            {spot === 'landRoad' && <rect x={56} y={BASE - 4} width={80} height={6} fill="var(--text)" />}
            <line x1={pole} y1={BASE + (wet ? 26 : 0)} x2={pole} y2={y - 16} stroke="var(--text)" strokeWidth={4} />
            <line x1={pole} y1={y} x2={6} y2={y} stroke="var(--m-copper)" strokeWidth={2.4} />
            <path d={`M${pole} ${y} C${pole + 40} ${y + 20} ${pole + 30} ${BASE - 14} ${pole + 80} ${BASE - 10} H350`} fill="none" stroke="var(--text)" strokeWidth={3} />
            {[280, 330].map((x) => <rect key={x} x={x - 16} y={BASE - 8} width={32} height={14} rx={6} fill="var(--surface-2)" stroke="var(--text)" />)}
            <circle cx={pole} cy={y} r={5} fill="var(--accent)" />
            <path d={`M${pole - 22} ${y} V${BASE} M${pole - 28} ${y} H${pole - 16} M${pole - 28} ${BASE} H${pole - 16}`} stroke="var(--accent)" strokeWidth={1.6} fill="none" />
            <text x={pole - 28} y={(y + BASE) / 2} fontSize="14" fontWeight={700} textAnchor="end" fill="var(--accent)">{`${h} m`}</text>
            <text x={pole + 12} y={y - 8} fontSize="12" fill="var(--text)">접속점</text>
            <text x={8} y={y - 8} fontSize="12" fill="var(--muted)">가공전선</text>
            <text x={352} y={BASE - 20} fontSize="12" textAnchor="end" fill="var(--text)">수상전선(부유식)</text>
            <text x={20} y={230} fontSize="12" fill="var(--text)">{spot === 'landRoad' ? '도로' : '육상'}</text>
            <text x={320} y={230} fontSize="12" textAnchor="end" fill="var(--text)">수면</text>
          </svg>
          <div className="fig-body">
            <Seg label="사용전압" options={VOLTS} value={volt} onChange={setVolt} />
            <Seg label="접속점의 자리" options={SPOTS} value={spot} onChange={setSpot} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>
              KEC 335.3 수상전선로, 1. {wet ? '수면 위의 접속점은 저압 4 m, 고압 5 m 이상이다.' : '육상의 접속점은 5 m 이상이고, 저압이고 도로 위가 아니면 4 m까지다.'} 가로 거리는 그림의 것이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
