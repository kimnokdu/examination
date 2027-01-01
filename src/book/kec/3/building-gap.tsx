import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { building, cornerRise, type Cls, type Wire } from './heights.math';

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

/** 전선을 둘 수 없는 곳이 건물 둘레에 생긴다. 위쪽이 옆보다 넓고, 모서리는 둥글게 깎이며, 케이블은 좁다 */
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
            {/* 지붕 위, 모서리(원호), 벽 옆(KEC 332.11의 4) */}
            <path d={`M0 ${top}H${WALL}A${up * M} ${up * M} 0 0 1 ${right} ${ROOF - M * cornerRise(up, side)}V${GROUND}H${WALL}V${ROOF}H0Z`} fill="var(--bad)" fillOpacity={0.16} stroke="var(--bad)" strokeDasharray="5 3" />
            <rect x={0} y={ROOF} width={WALL} height={GROUND - ROOF} fill="var(--surface-2)" />
            <path d={`M0 ${ROOF}H${WALL}V${GROUND}`} fill="none" stroke="var(--text)" strokeWidth={2} />
            <line x1={0} y1={GROUND} x2={350} y2={GROUND} stroke="var(--text)" strokeWidth={1.4} />
            <text x={90} y={ROOF + 20} fontSize="12" textAnchor="middle" fill="var(--text)">지붕(상부 조영재)</text>
            <text x={90} y={GROUND - 30} fontSize="12" textAnchor="middle" fill="var(--muted)">건조물</text>
            <circle cx={90} cy={top} r={5} fill="var(--m-copper)" stroke="var(--text)" />
            <circle cx={right} cy={200} r={5} fill="var(--m-copper)" stroke="var(--text)" />
            <path d={`M90 ${top + 6} V${ROOF - 2} M84 ${ROOF - 2} H96`} stroke="var(--accent)" strokeWidth={1.6} fill="none" />
            <path d={`M${WALL} 200 H${right - 6} M${WALL} 194 V206`} stroke="var(--accent)" strokeWidth={1.6} fill="none" />
            <text x={98} y={(top + ROOF) / 2 + 4} fontSize="14" fontWeight={700} fill="var(--accent)">{`위 ${up} m`}</text>
            <text x={right + 12} y={204} fontSize="14" fontWeight={700} fill="var(--accent)">{`옆 ${side} m`}</text>
            <text x={right + 12} y={ROOF - 20} fontSize="12" fill="var(--text)">모서리</text>
            <text x={90} y={top - 12} fontSize="12" textAnchor="middle" fill="var(--text)">전선</text>
          </svg>
          <div className="fig-body">
            <Seg label="사용전압" options={VOLTS} value={v} onChange={setV} />
            <Seg label="전선" options={WIRES} value={w} onChange={setW} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>{NOTE[v]} 점선으로 두른 구역에는 전선을 두지 않는다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
