import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';

const KINDS = [
  { value: 'single', label: '단독접지', note: '대상마다 접지극을 따로 두고 서로 잇지 않는다.' },
  { value: 'common', label: '공통접지', note: '고압·특고압과 저압 전기설비의 접지극을 서로 잇는다. 이 그림에서 피뢰와 통신은 잇지 않았다.' },
  { value: 'merged', label: '통합접지', note: '전기설비, 피뢰설비, 전자통신설비의 접지극을 함께 쓴다. 서지보호장치를 설치해야 한다.' },
] as const;
type Kind = (typeof KINDS)[number]['value'];
const ITEMS = ['고압·특고압', '저압', '피뢰', '통신'];
const X = [48, 136, 224, 312];
/** 어느 접지극끼리 이어지는가 */
const LINKED: Record<Kind, number[]> = { single: [], common: [0, 1], merged: [0, 1, 2, 3] };

/** 세 가지 시설 종류는 '어느 접지극까지 함께 쓰는가'로 갈린다는 것을 알게 된다 */
export default function EarthKinds() {
  const [kind, setKind] = useState<Kind>('common');
  const linked = LINKED[kind];
  return (
    <FigFrame title="단독접지, 공통접지, 통합접지">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 190" role="img" aria-label="네 가지 설비의 접지극이 이어지는 모습">
            <line x1={10} y1={112} x2={350} y2={112} stroke="var(--muted)" strokeWidth={1.2} />
            <text x={350} y={106} fontSize="11" textAnchor="end" fill="var(--muted)">지표면</text>
            {ITEMS.map((name, i) => {
              const on = linked.includes(i);
              return (
                <g key={name}>
                  <rect x={X[i] - 40} y={26} width={80} height={34} rx={6} fill="none" stroke={on ? 'var(--accent)' : 'var(--text)'} strokeWidth={on ? 2.6 : 1.4} />
                  <text x={X[i]} y={48} fontSize="12" textAnchor="middle">{name}</text>
                  <path d={`M${X[i]} 60 V142`} fill="none" stroke="var(--text)" strokeWidth={1.8} />
                  <rect x={X[i] - 5} y={142} width={10} height={28} rx={2} fill="var(--m-copper)" />
                </g>
              );
            })}
            {linked.length > 1 && <path d={`M${X[linked[0]]} 130 H${X[linked[linked.length - 1]]}`} fill="none" stroke="var(--accent)" strokeWidth={3} />}
            {linked.map((i) => <circle key={i} cx={X[i]} cy={130} r={4.5} fill="var(--accent)" />)}
            <text x={180} y={186} fontSize="11" textAnchor="middle" fill="var(--muted)">접지극(구릿빛 막대)</text>
          </svg>
          <Seg label="시설 종류" options={KINDS} value={kind} onChange={setKind} />
          <p className="fig-note" style={{ minHeight: '3.4em' }}>{KINDS.find((k) => k.value === kind)!.note}</p>
        </div>
      )}
    </FigFrame>
  );
}
