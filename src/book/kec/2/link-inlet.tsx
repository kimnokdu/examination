import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { LIMIT, linkCheck } from './link.math';

const PATH = [{ value: false, label: '마당으로' }, { value: true, label: '남의 집 안을 지나' }] as const;
const WIDTH = [{ value: 4, label: '길 4 m' }, { value: 5, label: '길 5 m' }, { value: 6, label: '길 6 m' }] as const;
/** 1 m 의 길이. 분기점의 x, 선의 y */
const [K, X0, Y] = [1.55, 66, 96];

function House({ x, name, w = 34 }: { x: number; name: string; w?: number }) {
  return (
    <g>
      <path d={`M${x} ${Y - 14}H${x + w}V${Y + 22}H${x}ZM${x - 4} ${Y - 14}L${x + w / 2} ${Y - 32}L${x + w + 4} ${Y - 14}`} fill="none" stroke="var(--text)" strokeWidth={1.8} />
      <text x={x + w / 2} y={Y + 38} fontSize="13" textAnchor="middle" fill="var(--text)">{name}</text>
    </g>
  );
}

/** 이웃 연결 인입선은 갈라진 곳에서 100 m 를 넘지 않고, 폭 5 m 를 넘는 길을 건너지 않고, 옥내를 지나지 않아야 한다 */
export default function LinkInlet() {
  const [far, setFar] = useState(60);
  const [road, setRoad] = useState<number>(4);
  const [indoor, setIndoor] = useState(false);
  const r = linkCheck(far, road, indoor);
  const xb = X0 + K * far;
  const xr = X0 + K * 22;
  const tone = (ok: boolean) => (ok ? 'var(--ok)' : 'var(--bad)');
  return (
    <FigFrame title="이웃 연결 인입선의 조건">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label="전주에서 A 집을 거쳐 B 집으로 가는 이웃 연결 인입선">
            <path d={`M${xr} 40H${xr + K * road}V150H${xr}Z`} fill="var(--line)" />
            <text x={xr + (K * road) / 2} y={32} fontSize="12" textAnchor="middle" fill={tone(r.road)}>{`길 ${road} m`}</text>
            <circle cx={14} cy={Y - 30} r={5} fill="var(--text)" />
            <path d={`M14 ${Y - 30}V${Y + 26}`} stroke="var(--text)" strokeWidth={3} fill="none" />
            <text x={14} y={Y + 42} fontSize="12" textAnchor="middle" fill="var(--text)">전주</text>
            <House x={X0 - 34} name="A 집" />
            {/* 인입선(전주에서 A 집)과 A 에서 갈라져 B 로 가는 선 */}
            <path d={`M14 ${Y - 30}L${X0} ${Y - 8}`} stroke="var(--muted)" strokeWidth={2.4} fill="none" />
            <path d={`M${X0} ${Y - 8}L${xb} ${Y - 8}`} stroke={tone(r.ok)} strokeWidth={3} fill="none" />
            <circle cx={X0} cy={Y - 8} r={4} fill={tone(r.ok)} />
            {indoor && (
              <g>
                <path d={`M118 ${Y - 26}H140V${Y + 16}H118Z`} fill="none" stroke="var(--bad)" strokeWidth={2} />
                <text x={129} y={Y + 32} fontSize="12" textAnchor="middle" fill="var(--bad)">C 집 안</text>
              </g>
            )}
            <House x={xb} name="B 집" w={28} />
            <path d={`M${X0} 160H${xb}M${X0} 154V166M${xb} 154V166`} stroke={tone(r.distance)} strokeWidth={1.4} fill="none" />
            <text x={(X0 + xb) / 2} y={154} fontSize="13" textAnchor="middle" fill={tone(r.distance)}>{`${far} m`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="건너는 길" options={WIDTH} value={road} onChange={setRoad} />
            <Seg label="선이 지나는 곳" options={PATH} value={indoor} onChange={setIndoor} />
            <Slider label="분기점에서" min={60} max={150} step={5} value={far} onChange={setFar} format={(v) => `${v} m`} />
            <p className="fig-note" style={{ minHeight: '3.4em' }}>
              {r.ok ? '세 조건을 모두 지켜 시설할 수 있다.' : [
                !r.distance && `${LIMIT.distance} m를 초과하는 곳에 미친다`, !r.road && `폭 ${LIMIT.road} m를 초과하는 길을 건넌다`, !r.indoor && '옥내를 통과한다',
              ].filter(Boolean).join(', ') + '. 시설할 수 없다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
