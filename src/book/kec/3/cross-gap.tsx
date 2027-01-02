import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { LIMIT, needsGuard, type Other } from './underground.math';

const OPTS = [{ value: 'weakLow', label: '약전류(저·고압)' }, { value: 'weakExtra', label: '약전류(특고압)' }, { value: 'fluid', label: '가연·유독 관' }, { value: 'pipe', label: '그 밖의 관' }] as const;
const NAME: Record<Other, string> = { weakLow: '약전류전선', weakExtra: '약전류전선', fluid: '가연·유독 관', pipe: '그 밖의 관' };
const NOTE: Record<Other, string> = {
  weakLow: '저압·고압 지중전선과 지중약전류전선(KEC 334.6의 1).',
  weakExtra: '특고압 지중전선과 지중약전류전선(KEC 334.6의 1).',
  fluid: '특고압 지중전선(334.6의 2). 25 kV 이하 다중접지식은 0.5 m 이하다.',
  pipe: '특고압 지중전선(334.6의 3). 그 관이 불연성이면 예외다.',
};
const M = 190; // 1 m
const X0 = 40; // 지중전선의 가운데
// 간격은 지중전선의 겉에서 상대의 겉까지 잰다
const A = X0 + 15;

/** 간격이 정한 값 이하로 좁아지면 내화성 격벽이나 관이 있어야 하고, 그 값은 상대와 전압마다 다르다 */
export default function CrossGap() {
  const [other, setOther] = useState<Other>('weakLow');
  const [dist, setDist] = useState(0.5);
  const guard = needsGuard(other, dist);
  const edge = A + dist * M;
  const x = edge + 13;
  const limit = LIMIT[other];
  const mid = (A + edge) / 2;
  return (
    <FigFrame title="지중전선 옆에 무엇이 있나">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 180" role="img" aria-label={`지중전선과 ${NAME[other]} 사이 ${dist} m, ${guard ? '격벽이나 관이 필요하다' : '격벽이나 관의 의무가 없다'}`}>
            <rect x={6} y={20} width={348} height={94} fill="var(--muted)" fillOpacity={0.12} />
            <rect x={A} y={20} width={limit * M} height={94} fill="var(--bad)" fillOpacity={0.13} />
            <line x1={A + limit * M} y1={20} x2={A + limit * M} y2={114} stroke="var(--bad)" strokeDasharray="5 3" />
            <circle cx={X0} cy={80} r={15} fill="var(--muted)" />
            <circle cx={X0} cy={80} r={6} fill="var(--m-copper)" />
            <circle cx={x} cy={80} r={13} fill="var(--surface-2)" stroke="var(--text)" strokeWidth={3} />
            {guard && <rect x={mid - 3} y={48} width={6} height={64} fill="var(--accent)" />}
            {guard && <text x={mid} y={42} fontSize="12" textAnchor="middle" fill="var(--accent)">격벽</text>}
            <path d={`M${A} 128 H${edge} M${A} 122 V134 M${edge} 122 V134`} stroke="var(--text)" fill="none" />
            <text x={mid} y={150} fontSize="12" textAnchor="middle" fill="var(--text)">{`${dist.toFixed(2)} m`}</text>
            <text x={X0} y={172} fontSize="12" textAnchor="middle" fill="var(--text)">지중전선</text>
            <text x={Math.min(Math.max(x, 130), 312)} y={172} fontSize="12" textAnchor="middle" fill="var(--text)">{NAME[other]}</text>
            <text x={Math.min(A + limit * M, 300)} y={14} fontSize="12" textAnchor="middle" fill="var(--bad)">{`${limit} m 이하`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="상대" options={OPTS} value={other} onChange={setOther} />
            <Slider label="간격" min={0.1} max={1.3} step={0.05} value={dist} onChange={(v) => setDist(Math.round(v * 100) / 100)} format={(v) => `${v.toFixed(2)} m`} />
            <p className="fig-note">
              {NOTE[other]} {guard ? '내화성 격벽을 두거나 불연성·난연성 관에 넣는다.' : '격벽이나 관의 의무가 없다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
