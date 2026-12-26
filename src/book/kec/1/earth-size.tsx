import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { baseMin, movableMin, neutralMin, type MovableCase, type NeutralCase, type Use } from './earthing.math';

const USES = [{ value: 'low', label: '저압' }, { value: 'high', label: '고압·특고압' }, { value: 'neutral', label: '중성점' }, { value: 'movable', label: '이동용' }] as const;
const BOLT = [{ value: false, label: '피뢰 접속 없음' }, { value: true, label: '피뢰 접속 있음' }] as const;
const NEUTRAL = [{ value: 'normal', label: '일반' }, { value: 'upTo7', label: '7 kV 이하' }, { value: 'multi25', label: '25 kV 다중접지' }] as const;
const MOVABLE = [{ value: 'cord', label: '저압 코드' }, { value: 'flex', label: '저압 연동연선' }, { value: 'high', label: '고압·중성점' }] as const;

interface Wire { name: string; area: number; color: string }
/** 원의 넓이가 단면적에 비례한다 */
const radius = (a: number) => Math.sqrt(a / Math.PI) * 10;

/** 접지도체의 굵기는 전압, 피뢰 접속, 쓰임에 따라 다르고 철은 구리보다 훨씬 굵어야 한다는 것을 알게 된다 */
export default function EarthSize() {
  const [use, setUse] = useState<Use>('low');
  const [bolt, setBolt] = useState(false);
  const [neutral, setNeutral] = useState<NeutralCase>('normal');
  const [movable, setMovable] = useState<MovableCase>('cord');
  const general = use === 'low' || use === 'high';
  const wires: Wire[] = general
    ? [{ name: '구리', area: baseMin(use === 'high', bolt, 'cu'), color: 'var(--m-copper)' }, { name: '철', area: baseMin(use === 'high', bolt, 'fe'), color: 'var(--m-iron)' }]
    : use === 'neutral' ? [{ name: '연동선', area: neutralMin(neutral), color: 'var(--m-copper)' }]
    : [{ name: movable === 'high' ? '케이블 도체·차폐' : '1개 도체', area: movableMin(movable), color: 'var(--m-copper)' }];
  const note = use === 'low' ? `접지도체의 선정(KEC 142.3.1의 1): ${bolt ? '피뢰시스템이 접속되면 구리 16, 철 50 이상' : '저압은 구리 6, 철 50'}.`
    : use === 'high' ? '접지도체(KEC 142.3.1의 1, 4 가): 구리 16 이상. 4 가의 6 도 함께 채운다.'
    : use === 'neutral' ? `중성점 접지용(KEC 142.3.1의 4 나): ${neutral === 'normal' ? '16 이상' : neutral === 'upTo7' ? '7 kV 이하 전로는 6 이상' : '지락 시 2초 이내 차단이면 6 이상'}. 1의 최소도 지킨다.`
    : `이동용(KEC 142.3.1의 4 다): ${movable === 'high' ? '3종·4종 캡타이어케이블 등 10 이상' : movable === 'cord' ? '다심 코드·캡타이어케이블 0.75 이상' : '유연성 있는 연동연선 1.5 이상'}.`;
  return (
    <FigFrame title="접지도체의 최소 단면적">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label="접지도체의 최소 단면적을 원의 넓이로 견준 그림">
            <text x={8} y={16} fontSize="11" fill="var(--muted)">원의 넓이가 단면적에 비례</text>
            <line x1={8} y1={100} x2={352} y2={100} stroke="var(--line)" strokeWidth={1.2} />
            {wires.map((w, i) => {
              const cx = wires.length === 1 ? 180 : 108 + i * 144;
              const r = radius(w.area);
              return (
                <g key={w.name}>
                  <circle cx={cx} cy={99 - r} r={r} fill={w.color} />
                  <text x={cx} y={122} fontSize="13" fontWeight={700} textAnchor="middle">{`${w.area} mm²`}</text>
                  <text x={cx} y={142} fontSize="12" textAnchor="middle" fill="var(--muted)">{w.name}</text>
                </g>
              );
            })}
          </svg>
          <Seg label="쓰임" options={USES} value={use} onChange={setUse} />
          {general && <Seg label="피뢰시스템" options={BOLT} value={bolt} onChange={setBolt} />}
          {use === 'neutral' && <Seg label="전로" options={NEUTRAL} value={neutral} onChange={setNeutral} />}
          {use === 'movable' && <Seg label="도체" options={MOVABLE} value={movable} onChange={setMovable} />}
          <p className="fig-note" style={{ minHeight: '3.4em' }}>{note}</p>
        </div>
      )}
    </FigFrame>
  );
}
