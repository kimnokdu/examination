import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { SPOTS, zonesAt } from './protect.math';

const STATES = [{ value: true, label: '구간을 겹친다' }, { value: false, label: '사이를 띄운다' }];
/** 고장점의 가로 자리: 모선, 차단기 왼쪽, 차단기 속, 차단기 오른쪽, 선로 */
const X = [52, 164, 188, 212, 300];
const Y = 92;
/** 두 변류기의 가로 자리 */
const [CT1, CT2] = [140, 236];

function Breaker({ x, y, open }: { x: number; y: number; open: boolean }) {
  return <rect x={x - 9} y={y - 9} width={18} height={18} fill={open ? 'var(--surface)' : 'var(--text)'} stroke="var(--text)" strokeWidth={2} />;
}

/** 이웃한 보호 구간은 차단기를 사이에 두고 겹쳐야 빈틈(사각지대)이 없다 */
export default function Zones() {
  const [spot, setSpot] = useState(3);
  const [overlap, setOverlap] = useState(true);
  const z = zonesAt(spot, overlap);
  const busEnd = overlap ? CT2 : CT1;
  const lineStart = overlap ? CT1 : CT2;
  const x = X[spot - 1];
  const line = (d: string) => <path d={d} fill="none" stroke="var(--text)" strokeWidth={1.8} />;
  const opened = [z.bus && '모선의 모든 차단기', z.line && (z.bus ? '선로 건너편 차단기' : '가운데 차단기와 선로 건너편 차단기')].filter(Boolean).join(', ');
  return (
    <FigFrame title="보호 구간의 겹침">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 184" role="img" aria-label="모선, 차단기 양옆의 두 변류기, 선로와 두 보호 구간">
            <rect x={16} y={36} width={busEnd - 4} height={84} rx={8} fill="none" stroke="var(--text)" strokeWidth={z.bus ? 3 : 1.2} strokeDasharray="7 4" />
            <rect x={lineStart - 12} y={50} width={354 - lineStart} height={104} rx={8} fill="none" stroke="var(--text)" strokeWidth={z.line ? 3 : 1.2} strokeDasharray="2 4" />
            <text x={20} y={22} fontSize="12">{z.bus ? '모선 구간: 동작' : '모선 구간'}</text>
            <text x={344} y={174} fontSize="12" textAnchor="end">{z.line ? '선로 구간: 동작' : '선로 구간'}</text>
            <line x1={52} y1={58} x2={52} y2={112} stroke="var(--text)" strokeWidth={5} />
            {line(`M30 ${Y} H346`)}
            <Breaker x={30} y={Y} open={z.bus} />
            {line('M52 66 H100')}
            <Breaker x={100} y={66} open={z.bus} />
            <Breaker x={188} y={Y} open={z.bus || z.line} />
            <Breaker x={330} y={Y} open={z.line} />
            {[CT1, CT2].map((c) => <circle key={c} cx={c} cy={Y} r={8} fill="none" stroke="var(--text)" strokeWidth={1.8} />)}
            <text x={CT1} y={Y + 22} fontSize="12" textAnchor="middle">CT</text>
            <text x={CT2} y={Y + 22} fontSize="12" textAnchor="middle">CT</text>
            <path d={`M${x + 6} ${Y - 26} L${x - 5} ${Y - 1} H${x + 4} L${x - 6} ${Y + 24}`} fill="none" stroke="var(--bad)" strokeWidth={2.8} />
          </svg>
          <div className="fig-body">
            <Slider label="고장점" min={1} max={5} step={1} value={spot} onChange={setSpot} format={(v) => SPOTS[v - 1]} />
            <Seg label="구간의 경계" options={STATES} value={overlap} onChange={setOverlap} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>
              <strong>{opened ? `${opened}가 열린다.` : '어느 구간에도 들지 않는다.'}</strong><br />
              {!opened ? '어느 주보호도 동작하지 않는다. 시간이 긴 후비보호가 끊을 때까지 고장이 이어진다.'
                : z.bus && z.line ? '겹친 곳의 고장은 두 구간이 함께 끊는다. 정전은 넓어지지만 놓치지 않는다.'
                  : '그 구간의 차단기만 열고 다른 곳은 살린다.'}
            </p>
            <p className="fig-note">CB는 차단기다. 채운 네모는 닫힌 차단기, 빈 네모는 열린 차단기다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
