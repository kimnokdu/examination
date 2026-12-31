import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { building, type Cls, type Wire } from './heights.math';

const VOLTS = [{ value: 'low', label: '저압' }, { value: 'high', label: '고압' }, { value: 'kv22', label: '22.9 kV' }] as const;
const WIRES = [{ value: 'ins', label: '절연전선' }, { value: 'cable', label: '케이블' }] as const;
const M = 40; // 1 m
const WALL = 150; // 벽의 x
const ROOF = 140; // 지붕의 y
const GROUND = 250;
const NOTE: Record<Cls, string> = {
  low: '저압(KEC 332.11 저·고압과 건조물). 고압·특고압 절연전선을 쓰면 케이블과 같은 값이다. 접촉 우려가 없게 하면 절연전선의 옆은 0.8 m다.',
  high: '고압(KEC 332.11 저·고압과 건조물). 접촉 우려가 없게 하면 옆·아래는 0.8 m다.',
  kv22: '35 kV 이하 특고압(KEC 333.23). 절연전선은 특고압 절연전선이고, 접촉 우려가 없게 하면 옆은 1 m다. 나전선은 모두 3 m다.',
};

/** 전선을 둘 수 없는 곳이 건물 둘레에 띠로 생긴다. 위쪽이 옆보다 넓고, 케이블은 좁다 */
export default function BuildingGap() {
  const [v, setV] = useState<Cls>('high');
  const [w, setW] = useState<Wire>('ins');
  const { up, side } = building(v, w);
  const top = ROOF - up * M;
  const right = WALL + side * M;
  return (
    <FigFrame title="건조물 둘레의 간격">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 270" role="img" aria-label={`상부 조영재에서 위로 ${up} m, 옆으로 ${side} m 안에는 전선을 두지 않는다`}>
            <path d={`M30 ${top} H${right} V${GROUND} H${WALL} V${ROOF} H30 Z`} fill="var(--bad)" fillOpacity={0.16} stroke="var(--bad)" strokeDasharray="5 3" />
            <rect x={30} y={ROOF} width={WALL - 30} height={GROUND - ROOF} fill="var(--surface-2)" stroke="var(--text)" strokeWidth={1.4} />
            <line x1={24} y1={ROOF} x2={WALL + 6} y2={ROOF} stroke="var(--text)" strokeWidth={4} />
            <line x1={10} y1={GROUND} x2={350} y2={GROUND} stroke="var(--text)" strokeWidth={1.4} />
            <text x={90} y={ROOF + 20} fontSize="12" textAnchor="middle" fill="var(--text)">상부 조영재</text>
            <text x={90} y={GROUND - 30} fontSize="12" textAnchor="middle" fill="var(--muted)">건조물</text>
            <circle cx={90} cy={top} r={5} fill="var(--m-copper)" stroke="var(--text)" />
            <circle cx={right} cy={200} r={5} fill="var(--m-copper)" stroke="var(--text)" />
            <path d={`M90 ${top + 6} V${ROOF - 2} M84 ${ROOF - 2} H96`} stroke="var(--accent)" strokeWidth={1.6} fill="none" />
            <path d={`M${WALL} 200 H${right - 6} M${WALL} 194 V206`} stroke="var(--accent)" strokeWidth={1.6} fill="none" />
            <text x={98} y={(top + ROOF) / 2 + 4} fontSize="14" fontWeight={700} fill="var(--accent)">{`위 ${up} m`}</text>
            <text x={right + 12} y={204} fontSize="14" fontWeight={700} fill="var(--accent)">{`옆 ${side} m`}</text>
            <text x={90} y={top - 12} fontSize="12" textAnchor="middle" fill="var(--text)">전선</text>
          </svg>
          <div className="fig-body">
            <Seg label="사용전압" options={VOLTS} value={v} onChange={setV} />
            <Seg label="전선" options={WIRES} value={w} onChange={setW} />
            <p className="fig-note">{NOTE[v]} 붉은 띠 안에는 전선을 두지 않는다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
